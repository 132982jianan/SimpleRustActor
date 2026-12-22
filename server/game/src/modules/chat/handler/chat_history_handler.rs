use crate::client_message::PlayerRequestHandler;
use crate::modules::chat::ChatService;
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::ChatHistoryReq;

/*
 功能：处理房间聊天历史查询请求。
 */
#[derive(Default, Injectable)]
pub struct ChatHistoryHandler {
    // 聊天领域服务：校验房间频道并从 Room 节点拉取本局聊天历史
    #[inject]
    chat_service: Inject<ChatService>,
}

#[async_trait]
impl PlayerRequestHandler<ChatHistoryReq> for ChatHistoryHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        chatHistoryRequest: ChatHistoryReq,
    ) {
        self.chat_service
            .handle_chat_history(playerActor, chatHistoryRequest)
            .await;
    }
}
