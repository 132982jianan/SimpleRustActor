use crate::client_message::PlayerRequestHandler;
use crate::modules::gomoku::GomokuService;
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::GomokuMatchStartReq;

/*
 功能：处理开始五子棋快速匹配请求。
 */
#[derive(Default, Injectable)]
pub struct GomokuMatchStartHandler {
    // 五子棋领域服务：预扣入场豆并将玩家加入 Center 快速匹配队列
    #[inject]
    gomoku_service: Inject<GomokuService>,
}

#[async_trait]
impl PlayerRequestHandler<GomokuMatchStartReq> for GomokuMatchStartHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        gomokuMatchStartRequest: GomokuMatchStartReq,
    ) {
        self.gomoku_service
            .handle_match_start(playerActor, gomokuMatchStartRequest)
            .await;
    }
}
