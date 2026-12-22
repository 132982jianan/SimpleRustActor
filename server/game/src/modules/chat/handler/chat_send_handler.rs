use crate::client_message::PlayerRequestHandler;
use crate::modules::chat::ChatService;
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::ChatSendReq;

/*
 功能：处理发送房间聊天消息请求。
 */
#[derive(Default, Injectable)]
pub struct ChatSendHandler {
    // 聊天领域服务：校验房间频道并将本局聊天消息转发至 Room 节点广播
    #[inject]
    chat_service: Inject<ChatService>,
}

#[async_trait]
impl PlayerRequestHandler<ChatSendReq> for ChatSendHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        chatSendRequest: ChatSendReq,
    ) {
        self.chat_service
            .handle_chat_send(playerActor, chatSendRequest)
            .await;
    }
}
