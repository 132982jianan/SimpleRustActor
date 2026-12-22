use crate::net::OutboundWsCmd;
use common::proto::proto::MsgId;
use common::proto::{ClientMessage, ClientMsgProtocol};
use tokio::sync::mpsc;

/// 会话 Actor 独占状态（持有底层加密 WebSocket 发送通道、被踢标记与登录绑定关系）
pub struct SessionActorState {
    pub session_id: i64,
    pub outbound_sender: mpsc::UnboundedSender<OutboundWsCmd>,
    pub account_id: Option<String>,
    pub player_id: Option<i64>,
    pub kicked: bool,
}

impl SessionActorState {
    pub fn new(sessionId: i64, outboundSender: mpsc::UnboundedSender<OutboundWsCmd>) -> Self {
        Self {
            session_id: sessionId,
            outbound_sender: outboundSender,
            account_id: None,
            player_id: None,
            kicked: false,
        }
    }

    /// 将业务响应或推送写入当前加密 WebSocket 连接（自动由类型推导 MsgId）
    pub fn write_client_message<M: ClientMessage>(&self, message: &M) {
        let plainBytes = ClientMsgProtocol::encode_message(message);
        let _ = self
            .outbound_sender
            .send(OutboundWsCmd::SendPlain(plainBytes));
    }

    /// 将已编码的跨节点下行消息字节写入当前加密 WebSocket 连接
    pub fn write_client_bytes(&self, messageId: MsgId, bodyBytes: Vec<u8>) {
        let plainBytes = ClientMsgProtocol::encode_raw(messageId, bodyBytes);
        let _ = self
            .outbound_sender
            .send(OutboundWsCmd::SendPlain(plainBytes));
    }

    pub fn close_transport(&self, closeReason: impl Into<String>) {
        let _ = self
            .outbound_sender
            .send(OutboundWsCmd::Close(closeReason.into()));
    }
}
