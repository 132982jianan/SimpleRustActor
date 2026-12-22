use crate::modules::gomoku::manager::GomokuProtoManager;
use crate::modules::player::actor::PlayerActor;
use crate::modules::player::PlayerService;
use bson::{doc, DateTime as BsonDateTime};
use common::di::{Inject, Injectable};
use common::mongo::Db;
use common::proto::proto::{ErrorCode, GomokuReplayPlayReq};
use common::time::GameClock;
use futures::TryStreamExt;
use tracing::warn;

/*
 功能：五子棋 72 逻辑小时棋谱回放查询与归属校验管理器。
 */
#[derive(Default, Injectable)]
pub struct GomokuReplayManager {
    // 玩家领域服务：用于向玩家客户端下发棋谱列表与棋谱播放响应
    #[inject]
    player_service: Inject<PlayerService>,
    // 五子棋协议组装管理器：将持久化棋谱文档转换为客户端回放响应协议
    #[inject]
    gomoku_proto_manager: Inject<GomokuProtoManager>,
}

impl GomokuReplayManager {
    pub async fn handle_replay_list(&self, playerActor: &mut PlayerActor) {
        let Some(playerState) = playerActor.state() else {
            return;
        };
        let playerId = playerState.player.player_id;
        let nowDateTime = BsonDateTime::from_millis(GameClock::global().now_millis());

        let queryFilter = doc! {
            "$or": [
                { "blackPlayerId": playerId },
                { "whitePlayerId": playerId }
            ],
            "expireAt": { "$gt": nowDateTime }
        };

        let replayCollection = Db::global().db_gomoku_replay.raw();
        let replayCursor = match replayCollection
            .find(queryFilter)
            .sort(doc! { "endedAt": -1 })
            .limit(50)
            .await
        {
            Ok(cursor) => cursor,
            Err(error) => {
                warn!("查询五子棋历史棋谱列表失败: {:?}", error);
                let errorResp = self
                    .gomoku_proto_manager
                    .build_replay_list_error_resp(ErrorCode::ErrServerBusy);
                self.player_service.post_to_client(playerState, &errorResp);
                return;
            }
        };

        let replayDocs = replayCursor
            .try_collect::<Vec<_>>()
            .await
            .unwrap_or_default();
        let replayListResp = self
            .gomoku_proto_manager
            .build_replay_list_resp(&replayDocs);
        self.player_service
            .post_to_client(playerState, &replayListResp);
    }

    pub async fn handle_replay_play(
        &self,
        playerActor: &mut PlayerActor,
        gomokuReplayPlayReq: GomokuReplayPlayReq,
    ) {
        let Some(playerState) = playerActor.state() else {
            return;
        };
        let playerId = playerState.player.player_id;
        let nowMillis = GameClock::global().now_millis();

        let replayDocOption = match Db::global()
            .db_gomoku_replay
            .find_by_id(gomokuReplayPlayReq.replay_id)
            .await
        {
            Ok(replayDoc) => replayDoc,
            Err(error) => {
                warn!("查询单局五子棋棋谱失败: {:?}", error);
                None
            }
        };

        let Some(replayDoc) = replayDocOption else {
            let errorResp = self.gomoku_proto_manager.build_replay_play_error_resp(
                ErrorCode::GomokuReplayUnavailable,
                gomokuReplayPlayReq.replay_id,
            );
            self.player_service.post_to_client(playerState, &errorResp);
            return;
        };

        // 二次校验归属与逻辑时间有效期（不暴露 roomId）
        if !replayDoc.involves_player(playerId)
            || replayDoc.expire_at.timestamp_millis() <= nowMillis
        {
            let errorResp = self.gomoku_proto_manager.build_replay_play_error_resp(
                ErrorCode::GomokuReplayUnavailable,
                gomokuReplayPlayReq.replay_id,
            );
            self.player_service.post_to_client(playerState, &errorResp);
            return;
        }

        let replayPlayResp = self.gomoku_proto_manager.build_replay_play_resp(&replayDoc);
        self.player_service
            .post_to_client(playerState, &replayPlayResp);
    }
}
