use crate::modules::chat::manager::ChatManager;
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::{ChatHistoryReq, ChatSendReq};
use common::service::{Service, ServiceOrder};

/*
 功能：房间聊天领域对外唯一服务入口（仅保留 ChatRoom 转发）。
 */
#[derive(Default, Injectable)]
pub struct ChatService {
    // 聊天核心管理器：执行房间频道校验与 Room RPC 转发
    #[inject]
    chat_manager: Inject<ChatManager>,
}

impl ChatService {
    /// 处理房间聊天历史查询请求
    pub async fn handle_chat_history(
        &self,
        playerActor: &mut PlayerActor,
        chatHistoryRequest: ChatHistoryReq,
    ) {
        self.chat_manager
            .handle_chat_history(playerActor, chatHistoryRequest)
            .await;
    }

    /// 处理发送房间聊天消息请求
    pub async fn handle_chat_send(
        &self,
        playerActor: &mut PlayerActor,
        chatSendRequest: ChatSendReq,
    ) {
        self.chat_manager
            .handle_chat_send(playerActor, chatSendRequest)
            .await;
    }
}

#[async_trait]
impl Service for ChatService {
    fn name(&self) -> &'static str {
        "ChatService"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }
}
