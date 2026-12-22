use crate::net::OutboundWsCmd;
use common::proto::proto::MsgId;
use common::proto::{ClientMessage, ClientMsgProtocol};
use tokio::sync::mpsc;

/// 会话 Actor 独占状态（持有底层加密 WS 发送通道与登录绑定关系）
pub struct SessionActorState {
    pub session_id: i64,
    pub outbound_tx: mpsc::UnboundedSender<OutboundWsCmd>,
    pub account_id: Option<String>,
    pub player_id: Option<i64>,
}

impl SessionActorState {
    pub fn new(session_id: i64, outbound_tx: mpsc::UnboundedSender<OutboundWsCmd>) -> Self {
        Self {
            session_id,
            outbound_tx,
            account_id: None,
            player_id: None,
        }
    }

    /// 将业务响应或推送写入当前加密 WebSocket 连接（自动由类型推导 MsgId）
    pub fn write_client_message<M: ClientMessage>(&self, message: &M) {
        let plain = ClientMsgProtocol::encode_message(message);
        let _ = self.outbound_tx.send(OutboundWsCmd::SendPlain(plain));
    }

    /// 将已编码的跨节点下行消息字节写入当前加密 WebSocket 连接
    pub fn write_client_bytes(&self, msg_id: MsgId, body: Vec<u8>) {
        let plain = ClientMsgProtocol::encode_raw(msg_id, body);
        let _ = self.outbound_tx.send(OutboundWsCmd::SendPlain(plain));
    }

    pub fn close_transport(&self, reason: impl Into<String>) {
        let _ = self.outbound_tx.send(OutboundWsCmd::Close(reason.into()));
    }
}
