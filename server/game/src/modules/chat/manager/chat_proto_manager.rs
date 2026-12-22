use common::di::Injectable;
use common::proto::proto::{ChatHistoryResp, ChatSendResp, ErrorCode};

/*
 功能：房间聊天领域 Protobuf 协议组装管理器，统一构造聊天历史与发送失败兜底响应。
 */
#[derive(Default, Injectable)]
pub struct ChatProtoManager;

impl ChatProtoManager {
    /// 构建房间聊天历史失败响应协议
    pub fn build_chat_history_error_resp(
        &self,
        errorCode: ErrorCode,
        channel: i32,
        targetId: i64,
    ) -> ChatHistoryResp {
        ChatHistoryResp {
            code: errorCode as i32,
            channel,
            target_id: targetId,
            messages: Vec::new(),
        }
    }

    /// 构建发送房间聊天消息响应协议
    pub fn build_chat_send_resp(&self, errorCode: ErrorCode) -> ChatSendResp {
        ChatSendResp {
            code: errorCode as i32,
        }
    }
}
