use crate::client_message::AccountRequestHandler;
use crate::modules::account::actor::AccountActor;
use crate::modules::account::AccountService;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::PlayerLoginReq;

/*
 功能：处理选服进入游戏请求。
 */
#[derive(Default, Injectable)]
pub struct PlayerLoginHandler {
    // 账号领域服务：校验选服、分配或复用 playerId 并拉起 PlayerActor
    #[inject]
    account_service: Inject<AccountService>,
}

#[async_trait]
impl AccountRequestHandler<PlayerLoginReq> for PlayerLoginHandler {
    async fn handle_request(
        &self,
        accountActor: &mut AccountActor,
        sessionId: i64,
        playerLoginReq: PlayerLoginReq,
    ) {
        self.account_service
            .handle_player_login(accountActor, sessionId, playerLoginReq)
            .await;
    }
}
