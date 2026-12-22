use crate::modules::session::SessionService;
use axum::extract::ws::{Message, WebSocket};
use common::di::Container;
use common::modules::id::IdService;
use common::net::CryptSession;
use common::proto::ClientMsgProtocol;
use futures::{SinkExt, StreamExt};
use std::time::Duration;
use tokio::sync::mpsc;
use tracing::{debug, info, warn};

const WS_READ_TIMEOUT: Duration = Duration::from_secs(30);
const WS_WRITE_TIMEOUT: Duration = Duration::from_secs(20);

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
pub async fn handle_ws_connection(mut socket: WebSocket) {
    let mut crypt = CryptSession::new();

    // 阶段 1：完成首包 RSA 公钥 -> AES-128 密钥交换
    loop {
        let next_res = tokio::time::timeout(WS_READ_TIMEOUT, socket.recv()).await;
        let msg = match next_res {
            Ok(Some(Ok(m))) => m,
            Ok(Some(Err(err))) => {
                debug!("WS 握手阶段读错误: {:?}", err);
                return;
            }
            Ok(None) => return,
            Err(_) => {
                debug!("WS 握手超时 (30s)，主动关闭连接");
                let _ = socket.close().await;
                return;
            }
        };

        match msg {
            Message::Binary(bytes) => match crypt.feed_chunk(&bytes) {
                Ok((Some(handshake_reply), early_payloads)) => {
                    let send_ok = tokio::time::timeout(
                        WS_WRITE_TIMEOUT,
                        socket.send(Message::Binary(handshake_reply.into())),
                    )
                    .await;
                    if !matches!(send_ok, Ok(Ok(()))) {
                        warn!("回写 AES 握手包失败");
                        return;
                    }
                    // 握手成功，创建 SessionActor
                    let id_svc = Container::global().must_get::<IdService>();
                    let session_id = id_svc.new_session_id();
                    let (out_tx, out_rx) = mpsc::unbounded_channel::<OutboundWsCmd>();
                    let session_svc = Container::global().must_get::<SessionService>();
                    session_svc.on_session_connected(session_id, out_tx);

                    for plain in early_payloads {
                        dispatch_plain(session_id, &plain);
                    }
                    run_authenticated_loop(socket, crypt, session_id, out_rx).await;
                    return;
                }
                Ok((None, _)) => continue,
                Err(err) => {
                    warn!("WS 握手解析失败: {}", err);
                    let _ = socket.close().await;
                    return;
                }
            },
            Message::Ping(p) => {
                let _ = tokio::time::timeout(WS_WRITE_TIMEOUT, socket.send(Message::Pong(p))).await;
            }
            Message::Close(_) => return,
            _ => {}
        }
    }
}

async fn run_authenticated_loop(
    socket: WebSocket,
    mut crypt: CryptSession,
    session_id: i64,
    mut out_rx: mpsc::UnboundedReceiver<OutboundWsCmd>,
) {
    info!("WebSocket 握手完成，建立会话 sessionId={}", session_id);
    let (mut ws_sink, mut ws_stream) = socket.split();
    let disconnect_reason: String;

    loop {
        tokio::select! {
            cmd_opt = out_rx.recv() => {
                match cmd_opt {
                    Some(OutboundWsCmd::SendPlain(plain)) => {
                        match crypt.encode_frame(&plain) {
                            Ok(frame) => {
                                let res = tokio::time::timeout(
                                    WS_WRITE_TIMEOUT,
                                    ws_sink.send(Message::Binary(frame.into())),
                                ).await;
                                if !matches!(res, Ok(Ok(()))) {
                                    disconnect_reason = "write timeout or error".to_string();
                                    break;
                                }
                            }
                            Err(err) => {
                                warn!("加密下行帧失败 (session={}): {}", session_id, err);
                                disconnect_reason = "encrypt error".to_string();
                                break;
                            }
                        }
                    }
                    Some(OutboundWsCmd::Close(reason)) => {
                        let _ = tokio::time::timeout(WS_WRITE_TIMEOUT, ws_sink.close()).await;
                        disconnect_reason = reason;
                        break;
                    }
                    None => {
                        let _ = tokio::time::timeout(WS_WRITE_TIMEOUT, ws_sink.close()).await;
                        disconnect_reason = "session closed".to_string();
                        break;
                    }
                }
            }
            recv_res = tokio::time::timeout(WS_READ_TIMEOUT, ws_stream.next()) => {
                match recv_res {
                    Ok(Some(Ok(Message::Binary(bytes)))) => {
                        match crypt.feed_chunk(&bytes) {
                            Ok((_, payloads)) => {
                                for plain in payloads {
                                    dispatch_plain(session_id, &plain);
                                }
                            }
                            Err(err) => {
                                warn!("解密上行帧失败 (session={}): {}", session_id, err);
                                disconnect_reason = "decrypt error".to_string();
                                break;
                            }
                        }
                    }
                    Ok(Some(Ok(Message::Ping(p)))) => {
                        let _ = tokio::time::timeout(WS_WRITE_TIMEOUT, ws_sink.send(Message::Pong(p))).await;
                    }
                    Ok(Some(Ok(Message::Close(_)))) => {
                        disconnect_reason = "client close".to_string();
                        break;
                    }
                    Ok(Some(Ok(_))) => {}
                    Ok(Some(Err(err))) => {
                        disconnect_reason = format!("ws read error: {err}");
                        break;
                    }
                    Ok(None) => {
                        disconnect_reason = "ws eof".to_string();
                        break;
                    }
                    Err(_) => {
                        disconnect_reason = "read timeout (30s)".to_string();
                        break;
                    }
                }
            }
        }
    }

    let session_svc = Container::global().must_get::<SessionService>();
    session_svc.on_session_disconnected(session_id, disconnect_reason);
}

fn dispatch_plain(session_id: i64, plain: &[u8]) {
    match ClientMsgProtocol::decode_packet(plain) {
        Ok(client_msg) => {
            let session_svc = Container::global().must_get::<SessionService>();
            session_svc.on_client_msg(session_id, client_msg.msg_id, client_msg.body);
        }
        Err(err) => {
            warn!("解码 ClientMsg 失败 (session={}): {:?}", session_id, err);
        }
    }
}
