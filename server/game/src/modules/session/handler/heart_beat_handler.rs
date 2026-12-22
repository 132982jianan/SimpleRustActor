use crate::client_message::SessionRequestHandler;
use crate::modules::session::actor::SessionActor;
use crate::modules::session::SessionService;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::HeartBeatReq;

/*
 功能：处理客户端心跳保活请求。
 */
#[derive(Default, Injectable)]
pub struct HeartBeatHandler {
    // 会话领域服务：处理客户端心跳响应并驱动已登录账号/角色的心跳检测
    #[inject]
    session_service: Inject<SessionService>,
}

#[async_trait]
impl SessionRequestHandler<HeartBeatReq> for HeartBeatHandler {
    async fn handle_request(
        &self,
        sessionActor: &mut SessionActor,
        heartBeatRequest: HeartBeatReq,
    ) {
        self.session_service
            .handle_heart_beat(sessionActor, heartBeatRequest)
            .await;
    }
}
