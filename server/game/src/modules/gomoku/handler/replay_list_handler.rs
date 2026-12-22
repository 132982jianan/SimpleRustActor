use crate::client_message::PlayerRequestHandler;
use crate::modules::gomoku::GomokuService;
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::GomokuReplayListReq;

/*
 功能：处理查询本人 72 逻辑小时五子棋历史棋谱列表请求。
 */
#[derive(Default, Injectable)]
pub struct GomokuReplayListHandler {
    // 五子棋领域服务：查询玩家本人 72 逻辑小时内有效的历史对局列表
    #[inject]
    gomoku_service: Inject<GomokuService>,
}

#[async_trait]
impl PlayerRequestHandler<GomokuReplayListReq> for GomokuReplayListHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        gomokuReplayListRequest: GomokuReplayListReq,
    ) {
        self.gomoku_service
            .handle_replay_list(playerActor, gomokuReplayListRequest)
            .await;
    }
}
