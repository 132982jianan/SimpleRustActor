use crate::modules::gomoku::manager::GomokuProtoManager;
use crate::modules::player::actor::PlayerActor;
use crate::modules::player::PlayerService;
use bson::{doc, DateTime as BsonDateTime};
use common::db::DbGomokuReplay;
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
    /// 查询玩家 72 逻辑小时内参与的五子棋历史棋谱列表并下发客户端
    pub async fn handle_replay_list(&self, playerActor: &mut PlayerActor) {
        // 1. 按玩家参与身份与当前逻辑时间构造未过期棋谱查询条件
        let Some(playerState) = playerActor.state() else {
            return;
        };
        let playerId = playerState.player.player_id;
        let nowDateTime = BsonDateTime::from_millis(GameClock::global().now_millis());

        let queryFilter = doc! {
            "$or": [
                { DbGomokuReplay::FIELD_BLACK_PLAYER_ID: playerId },
                { DbGomokuReplay::FIELD_WHITE_PLAYER_ID: playerId }
            ],
            DbGomokuReplay::FIELD_EXPIRE_AT: { "$gt": nowDateTime }
        };

        // 2. 按终局时间倒序从 MongoDB 拉取最多 50 条历史棋谱
        let replayCollection = Db::global().db_gomoku_replay.raw();
        let replayCursor = match replayCollection
            .find(queryFilter)
            .sort(doc! { DbGomokuReplay::FIELD_ENDED_AT: -1 })
            .limit(50)
            .await
        {
            Ok(cursor) => cursor,
            Err(error) => {
                warn!("查询五子棋历史棋谱列表失败: {:?}", error);
                let errorResponse = self
                    .gomoku_proto_manager
                    .build_replay_list_error_resp(ErrorCode::ErrServerBusy);
                self.player_service
                    .post_to_client(playerState, &errorResponse);
                return;
            }
        };

        // 3. 组装棋谱列表响应协议并推送给客户端
        let replayDocuments = replayCursor
            .try_collect::<Vec<_>>()
            .await
            .unwrap_or_default();
        let replayListResponse = self
            .gomoku_proto_manager
            .build_replay_list_resp(&replayDocuments);
        self.player_service
            .post_to_client(playerState, &replayListResponse);
    }

    /// 校验棋谱归属与有效期后查询单局完整着法数据并下发客户端
    pub async fn handle_replay_play(
        &self,
        playerActor: &mut PlayerActor,
        gomokuReplayPlayRequest: GomokuReplayPlayReq,
    ) {
        // 1. 按 replayId 从 MongoDB 加载目标棋谱文档
        let Some(playerState) = playerActor.state() else {
            return;
        };
        let playerId = playerState.player.player_id;
        let nowMillis = GameClock::global().now_millis();

        let replayDocumentOption = match Db::global()
            .db_gomoku_replay
            .find_by_id(gomokuReplayPlayRequest.replay_id)
            .await
        {
            Ok(replayDocument) => replayDocument,
            Err(error) => {
                warn!("查询单局五子棋棋谱失败: {:?}", error);
                None
            }
        };

        let Some(replayDocument) = replayDocumentOption else {
            let errorResponse = self.gomoku_proto_manager.build_replay_play_error_resp(
                ErrorCode::GomokuReplayUnavailable,
                gomokuReplayPlayRequest.replay_id,
            );
            self.player_service
                .post_to_client(playerState, &errorResponse);
            return;
        };

        // 2. 二次校验玩家归属与逻辑时间有效期，防止越权或回放已过期棋谱
        if !replayDocument.involves_player(playerId)
            || replayDocument.expire_at.timestamp_millis() <= nowMillis
        {
            let errorResponse = self.gomoku_proto_manager.build_replay_play_error_resp(
                ErrorCode::GomokuReplayUnavailable,
                gomokuReplayPlayRequest.replay_id,
            );
            self.player_service
                .post_to_client(playerState, &errorResponse);
            return;
        }

        // 3. 组装完整回放响应并下发给客户端
        let replayPlayResponse = self
            .gomoku_proto_manager
            .build_replay_play_resp(&replayDocument);
        self.player_service
            .post_to_client(playerState, &replayPlayResponse);
    }
}
