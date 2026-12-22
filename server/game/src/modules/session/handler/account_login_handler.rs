use crate::client_message::SessionRequestHandler;
use crate::modules::session::actor::SessionActor;
use crate::modules::session::SessionService;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::AccountLoginReq;

/*
 功能：接收账号登录请求（对齐 SimpleKtActor session/handler/MsgAccountLoginHandler）。
 */
#[derive(Default, Injectable)]
pub struct AccountLoginHandler {
    // 会话领域服务：校验账号登录请求并调用 AccountActor 建立账号绑定
    #[inject]
    session_service: Inject<SessionService>,
}

#[async_trait]
impl SessionRequestHandler<AccountLoginReq> for AccountLoginHandler {
    async fn handle_request(
        &self,
        sessionActor: &mut SessionActor,
        accountLoginRequest: AccountLoginReq,
    ) {
        self.session_service
            .handle_account_login(sessionActor, accountLoginRequest)
            .await;
    }
}
