use crate::client_message::AccountRequestHandler;
use crate::modules::account::actor::AccountActor;
use crate::modules::account::AccountService;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::PlayerLoginReq;

/*
 功能：接收选服进入游戏请求（对齐 SimpleKtActor account/handler/MsgPlayerLoginHandler）。
 */
#[derive(Default, Injectable)]
pub struct PlayerLoginHandler {
    // 账号领域服务：校验所选区服并通过 PlayerActor 登录角色
    #[inject]
    account_service: Inject<AccountService>,
}

#[async_trait]
impl AccountRequestHandler<PlayerLoginReq> for PlayerLoginHandler {
    async fn handle_request(
        &self,
        accountActor: &mut AccountActor,
        playerLoginRequest: PlayerLoginReq,
    ) {
        self.account_service
            .handle_player_login(accountActor, playerLoginRequest)
            .await;
    }
}
