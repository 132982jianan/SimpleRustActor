use crate::client_message::PlayerRequestHandler;
use crate::modules::gomoku::GomokuService;
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::GomokuMatchCancelReq;

/*
 功能：处理取消五子棋快速匹配请求。
 */
#[derive(Default, Injectable)]
pub struct GomokuMatchCancelHandler {
    // 五子棋领域服务：通知 Center 移出匹配队列并确认后退还入场豆
    #[inject]
    gomoku_service: Inject<GomokuService>,
}

#[async_trait]
impl PlayerRequestHandler<GomokuMatchCancelReq> for GomokuMatchCancelHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        gomokuMatchCancelRequest: GomokuMatchCancelReq,
    ) {
        self.gomoku_service
            .handle_match_cancel(playerActor, gomokuMatchCancelRequest)
            .await;
    }
}
