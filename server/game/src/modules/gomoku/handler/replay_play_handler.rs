use crate::client_message::PlayerRequestHandler;
use crate::modules::gomoku::GomokuService;
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::GomokuReplayPlayReq;

/*
 功能：处理播放指定五子棋棋谱请求。
 */
#[derive(Default, Injectable)]
pub struct GomokuReplayPlayHandler {
    // 五子棋领域服务：校验归属与有效期后返回指定对局的完整棋谱操作序列
    #[inject]
    gomoku_service: Inject<GomokuService>,
}

#[async_trait]
impl PlayerRequestHandler<GomokuReplayPlayReq> for GomokuReplayPlayHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        gomokuReplayPlayRequest: GomokuReplayPlayReq,
    ) {
        self.gomoku_service
            .handle_replay_play(playerActor, gomokuReplayPlayRequest)
            .await;
    }
}
