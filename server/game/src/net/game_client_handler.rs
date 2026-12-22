use crate::modules::session::SessionService;
use axum::extract::ws::{Message, WebSocket};
use common::di::Container;
use common::modules::id::IdService;
use common::net::CryptSession;
use common::proto::rpc::SessionClientMsgAsk;
use common::proto::ClientMsgProtocol;
use futures::{SinkExt, StreamExt};
use std::time::Duration;
use tokio::sync::mpsc;
use tracing::{debug, info, warn};

const WS_READ_TIMEOUT: Duration = Duration::from_secs(30);
const WS_WRITE_TIMEOUT: Duration = Duration::from_secs(20);

pub const DISCONNECT_REASON_READ_TIMEOUT: &str = "read_timeout";
pub const DISCONNECT_REASON_WRITE_ERROR: &str = "write_timeout_or_error";
pub const DISCONNECT_REASON_ENCRYPT_ERROR: &str = "encrypt_error";
pub const DISCONNECT_REASON_DECRYPT_ERROR: &str = "decrypt_error";
pub const DISCONNECT_REASON_SESSION_CLOSED: &str = "session_closed";
pub const DISCONNECT_REASON_CLIENT_CLOSE: &str = "client_close";
pub const DISCONNECT_REASON_EOF: &str = "ws_eof";

/// 发送给底层 WebSocket 写循环的控制指令
#[derive(Debug)]
pub enum OutboundWsCmd {
    /// 待 AES 加密并附加 varint32 前缀发送的明文 ClientMsg 字节
    SendPlain(Vec<u8>),
    /// 主动关闭连接
    Close(String),
}

/// 单个 WebSocket 连接全生命周期驱动：
/// 1. RSA/AES 握手（读超时 30s / 写超时 20s）；
/// 2. 握手成功后才创建 SessionActor 并移交发送句柄；
/// 3. 持续解密并投递 ClientMsg 到 SessionActor；
/// 4. 连接断开或超时发送 SessionDisconnectedAsk 清理链路。
pub async fn handle_ws_connection(mut webSocket: WebSocket) {
    let mut cryptSession = CryptSession::new();

    // 阶段 1：完成首包 RSA 公钥 -> AES-128 密钥交换
    loop {
        let receiveResult = tokio::time::timeout(WS_READ_TIMEOUT, webSocket.recv()).await;
        let webSocketMessage = match receiveResult {
            Ok(Some(Ok(message))) => message,
            Ok(Some(Err(receiveError))) => {
                debug!("WS 握手阶段读错误: {:?}", receiveError);
                return;
            }
            Ok(None) => return,
            Err(_) => {
                debug!("WS 握手超时 (30s)，主动关闭连接");
                let _ = webSocket.close().await;
                return;
            }
        };

        match webSocketMessage {
            Message::Binary(binaryBytes) => match cryptSession.feed_chunk(&binaryBytes) {
                Ok((Some(handshakeReplyBytes), earlyPayloads)) => {
                    let sendResult = tokio::time::timeout(
                        WS_WRITE_TIMEOUT,
                        webSocket.send(Message::Binary(handshakeReplyBytes.into())),
                    )
                    .await;
                    if !matches!(sendResult, Ok(Ok(()))) {
                        warn!("回写 AES 握手包失败");
                        return;
                    }
                    // 握手成功，创建 SessionActor
                    let idService = Container::global().must_get::<IdService>();
                    let sessionId = idService.new_session_id();
                    let (outboundSender, outboundReceiver) =
                        mpsc::unbounded_channel::<OutboundWsCmd>();
                    let sessionService = Container::global().must_get::<SessionService>();
                    sessionService.post_session_actor_connected(sessionId, outboundSender);

                    for plainBytes in earlyPayloads {
                        dispatch_plain(sessionId, &plainBytes);
                    }
                    run_authenticated_loop(webSocket, cryptSession, sessionId, outboundReceiver)
                        .await;
                    return;
                }
                Ok((None, _)) => continue,
                Err(parseError) => {
                    warn!("WS 握手解析失败: {}", parseError);
                    let _ = webSocket.close().await;
                    return;
                }
            },
            Message::Ping(pingPayload) => {
                let _ = tokio::time::timeout(
                    WS_WRITE_TIMEOUT,
                    webSocket.send(Message::Pong(pingPayload)),
                )
                .await;
            }
            Message::Close(_) => return,
            _ => {}
        }
    }
}

async fn run_authenticated_loop(
    webSocket: WebSocket,
    mut cryptSession: CryptSession,
    sessionId: i64,
    mut outboundReceiver: mpsc::UnboundedReceiver<OutboundWsCmd>,
) {
    info!("WebSocket 握手完成，建立会话 sessionId={}", sessionId);
    let (mut webSocketSink, mut webSocketStream) = webSocket.split();
    let disconnectReason: String;

    loop {
        tokio::select! {
            outboundCommandOption = outboundReceiver.recv() => {
                match outboundCommandOption {
                    Some(OutboundWsCmd::SendPlain(plainBytes)) => {
                        match cryptSession.encode_frame(&plainBytes) {
                            Ok(encryptedFrame) => {
                                let sendResult = tokio::time::timeout(
                                    WS_WRITE_TIMEOUT,
                                    webSocketSink.send(Message::Binary(encryptedFrame.into())),
                                ).await;
                                if !matches!(sendResult, Ok(Ok(()))) {
                                    disconnectReason = DISCONNECT_REASON_WRITE_ERROR.to_string();
                                    break;
                                }
                            }
                            Err(encryptError) => {
                                warn!("加密下行帧失败 (session={}): {}", sessionId, encryptError);
                                disconnectReason = DISCONNECT_REASON_ENCRYPT_ERROR.to_string();
                                break;
                            }
                        }
                    }
                    Some(OutboundWsCmd::Close(closeReason)) => {
                        let _ = tokio::time::timeout(WS_WRITE_TIMEOUT, webSocketSink.close()).await;
                        disconnectReason = closeReason;
                        break;
                    }
                    None => {
                        let _ = tokio::time::timeout(WS_WRITE_TIMEOUT, webSocketSink.close()).await;
                        disconnectReason = DISCONNECT_REASON_SESSION_CLOSED.to_string();
                        break;
                    }
                }
            }
            receiveResult = tokio::time::timeout(WS_READ_TIMEOUT, webSocketStream.next()) => {
                match receiveResult {
                    Ok(Some(Ok(Message::Binary(binaryBytes)))) => {
                        match cryptSession.feed_chunk(&binaryBytes) {
                            Ok((_, decodedPayloads)) => {
                                for plainBytes in decodedPayloads {
                                    dispatch_plain(sessionId, &plainBytes);
                                }
                            }
                            Err(decryptError) => {
                                warn!("解密上行帧失败 (session={}): {}", sessionId, decryptError);
                                disconnectReason = DISCONNECT_REASON_DECRYPT_ERROR.to_string();
                                break;
                            }
                        }
                    }
                    Ok(Some(Ok(Message::Ping(pingPayload)))) => {
                        let _ = tokio::time::timeout(WS_WRITE_TIMEOUT, webSocketSink.send(Message::Pong(pingPayload))).await;
                    }
                    Ok(Some(Ok(Message::Close(_)))) => {
                        disconnectReason = DISCONNECT_REASON_CLIENT_CLOSE.to_string();
                        break;
                    }
                    Ok(Some(Ok(_))) => {}
                    Ok(Some(Err(readError))) => {
                        disconnectReason = format!("ws_read_error: {readError}");
                        break;
                    }
                    Ok(None) => {
                        disconnectReason = DISCONNECT_REASON_EOF.to_string();
                        break;
                    }
                    Err(_) => {
                        disconnectReason = DISCONNECT_REASON_READ_TIMEOUT.to_string();
                        break;
                    }
                }
            }
        }
    }

    let sessionService = Container::global().must_get::<SessionService>();
    sessionService.post_session_actor_disconnected(sessionId, disconnectReason);
}

fn dispatch_plain(sessionId: i64, plainBytes: &[u8]) {
    match ClientMsgProtocol::decode_packet(plainBytes) {
        Ok(clientMessage) => {
            let sessionService = Container::global().must_get::<SessionService>();
            sessionService.post_session_actor_client_msg(
                sessionId,
                SessionClientMsgAsk {
                    msg_id: clientMessage.msg_id,
                    body: clientMessage.body,
                },
            );
        }
        Err(decodeError) => {
            warn!("解码 ClientMsg 失败 (session={}): {:?}", sessionId, decodeError);
        }
    }
}
