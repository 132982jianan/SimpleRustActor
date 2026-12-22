use crate::client_message::PlayerRequestHandler;
use crate::modules::gomoku::GomokuService;
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::GomokuMoveReq;

/*
 功能：处理五子棋落子请求。
 */
#[derive(Default, Injectable)]
pub struct GomokuMoveHandler {
    // 五子棋领域服务：将落子请求转发至所在 Room 节点执行判胜与广播
    #[inject]
    gomoku_service: Inject<GomokuService>,
}

#[async_trait]
impl PlayerRequestHandler<GomokuMoveReq> for GomokuMoveHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        gomokuMoveRequest: GomokuMoveReq,
    ) {
        self.gomoku_service
            .handle_move(playerActor, gomokuMoveRequest)
            .await;
    }
}
