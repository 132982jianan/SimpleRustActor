use crate::client_message::PlayerRequestHandler;
use crate::modules::gomoku::GomokuService;
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::GomokuDrawRespondReq;

/*
 功能：处理五子棋回应求和请求。
 */
#[derive(Default, Injectable)]
pub struct GomokuDrawRespondHandler {
    // 五子棋领域服务：将同意/拒绝求和回应转发至所在 Room 节点
    #[inject]
    gomoku_service: Inject<GomokuService>,
}

#[async_trait]
impl PlayerRequestHandler<GomokuDrawRespondReq> for GomokuDrawRespondHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        gomokuDrawRespondRequest: GomokuDrawRespondReq,
    ) {
        self.gomoku_service
            .handle_draw_respond(playerActor, gomokuDrawRespondRequest)
            .await;
    }
}
