use crate::client_message::SessionRequestHandler;
use crate::modules::account::AccountService;
use crate::modules::session::actor::SessionActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::AccountLoginReq;

/*
 功能：处理客户端账号登录请求。
 */
#[derive(Default, Injectable)]
pub struct AccountLoginHandler {
    // 账号领域服务：执行账号登录参数校验、跨服占位与会话绑定
    #[inject]
    account_service: Inject<AccountService>,
}

#[async_trait]
impl SessionRequestHandler<AccountLoginReq> for AccountLoginHandler {
    async fn handle_request(
        &self,
        sessionActor: &mut SessionActor,
        accountLoginReq: AccountLoginReq,
    ) {
        self.account_service
            .handle_account_login(sessionActor, accountLoginReq)
            .await;
    }
}
