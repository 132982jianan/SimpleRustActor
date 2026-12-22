use crate::client_message::PlayerRequestRegistry;
use crate::modules::chat::handler::{ChatHistoryHandler, ChatSendHandler};
use crate::modules::chat::manager::ChatManager;
use crate::modules::player::actor::PlayerActor;
use anyhow::Result;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::{ChatHistoryReq, ChatSendReq};
use common::service::{Service, ServiceOrder};

/*
 功能：房间聊天领域对外唯一服务入口（仅保留 ChatRoom 转发）。
 */
#[derive(Default, Injectable)]
pub struct ChatService {
    // 玩家请求注册表：启动时注册房间聊天历史与发送协议处理器
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 聊天核心管理器：执行房间频道校验与 Room RPC 转发
    #[inject]
    chat_manager: Inject<ChatManager>,
    // 聊天历史查询协议处理器：注册至请求分发中心
    #[inject]
    chat_history_handler: Inject<ChatHistoryHandler>,
    // 发送聊天消息协议处理器：注册至请求分发中心
    #[inject]
    chat_send_handler: Inject<ChatSendHandler>,
}

impl ChatService {
    /// 处理房间聊天历史查询请求
    pub async fn handle_chat_history(
        &self,
        playerActor: &mut PlayerActor,
        chatHistoryReq: ChatHistoryReq,
    ) {
        self.chat_manager
            .handle_chat_history(playerActor, chatHistoryReq)
            .await;
    }

    /// 处理发送房间聊天消息请求
    pub async fn handle_chat_send(&self, playerActor: &mut PlayerActor, chatSendReq: ChatSendReq) {
        self.chat_manager
            .handle_chat_send(playerActor, chatSendReq)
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

    async fn on_init(&self) -> Result<()> {
        self.request_registry
            .register_player(self.chat_history_handler.arc());
        self.request_registry
            .register_player(self.chat_send_handler.arc());
        Ok(())
    }
}
