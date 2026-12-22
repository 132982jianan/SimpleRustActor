use crate::client_message::PlayerRequestHandler;
use crate::modules::gomoku::GomokuService;
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::GomokuDrawOfferReq;

/*
 功能：处理五子棋发起求和请求。
 */
#[derive(Default, Injectable)]
pub struct GomokuDrawOfferHandler {
    // 五子棋领域服务：将发起求和请求转发至所在 Room 节点并通知对手
    #[inject]
    gomoku_service: Inject<GomokuService>,
}

#[async_trait]
impl PlayerRequestHandler<GomokuDrawOfferReq> for GomokuDrawOfferHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        gomokuDrawOfferRequest: GomokuDrawOfferReq,
    ) {
        self.gomoku_service
            .handle_draw_offer(playerActor, gomokuDrawOfferRequest)
            .await;
    }
}
