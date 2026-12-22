use crate::modules::gomoku_room_mgr::actor::{GomokuRoomMgrActor, RoomRoute};
use bson::{doc, DateTime as BsonDateTime};
use common::di::Injectable;
use common::mongo::Db;
use common::proto::rpc::{
    CenterGomokuRoomFinishedAnswer, CenterGomokuRoomFinishedAsk, GomokuRoomMgrQueryPlayerAnswer,
    GomokuRoomMgrQueryPlayerAsk, GomokuRoomMgrRegisterAnswer, GomokuRoomMgrRegisterAsk,
};
use common::time::GameClock;
use tracing::info;

/// 五子棋房间路由与 72 小时过期棋谱清理管理器
#[derive(Default, Injectable)]
pub struct GomokuRoomMgrManager;

impl GomokuRoomMgrManager {
    pub async fn handle_register(
        &self,
        gomokuRoomMgrActor: &mut GomokuRoomMgrActor,
        gomokuRoomMgrRegisterAsk: GomokuRoomMgrRegisterAsk,
    ) -> Result<GomokuRoomMgrRegisterAnswer, String> {
        let roomManagerState = gomokuRoomMgrActor.state_or_insert_with(Default::default);
        let roomRoute = RoomRoute {
            room_id: gomokuRoomMgrRegisterAsk.room_id,
            room_node_id: gomokuRoomMgrRegisterAsk.room_node_id,
        };
        for &playerId in &gomokuRoomMgrRegisterAsk.player_ids {
            roomManagerState.player_to_room.insert(playerId, roomRoute);
        }
        roomManagerState
            .room_to_players
            .insert(gomokuRoomMgrRegisterAsk.room_id, gomokuRoomMgrRegisterAsk.player_ids);
        Ok(GomokuRoomMgrRegisterAnswer { ok: true })
    }

    pub async fn handle_query_player(
        &self,
        gomokuRoomMgrActor: &mut GomokuRoomMgrActor,
        gomokuRoomMgrQueryPlayerAsk: GomokuRoomMgrQueryPlayerAsk,
    ) -> Result<GomokuRoomMgrQueryPlayerAnswer, String> {
        let roomManagerState = gomokuRoomMgrActor.state_or_insert_with(Default::default);
        if let Some(roomRoute) = roomManagerState
            .player_to_room
            .get(&gomokuRoomMgrQueryPlayerAsk.player_id)
        {
            Ok(GomokuRoomMgrQueryPlayerAnswer {
                in_room: true,
                room_id: roomRoute.room_id,
                room_node_id: roomRoute.room_node_id,
            })
        } else {
            Ok(GomokuRoomMgrQueryPlayerAnswer {
                in_room: false,
                room_id: 0,
                room_node_id: 0,
            })
        }
    }

    pub async fn handle_room_finished(
        &self,
        gomokuRoomMgrActor: &mut GomokuRoomMgrActor,
        centerGomokuRoomFinishedAsk: CenterGomokuRoomFinishedAsk,
    ) -> Result<CenterGomokuRoomFinishedAnswer, String> {
        let roomManagerState = gomokuRoomMgrActor.state_or_insert_with(Default::default);
        if let Some(registeredPlayerIds) = roomManagerState
            .room_to_players
            .remove(&centerGomokuRoomFinishedAsk.room_id)
        {
            for playerId in registeredPlayerIds {
                if roomManagerState
                    .player_to_room
                    .get(&playerId)
                    .map(|roomRoute| roomRoute.room_id == centerGomokuRoomFinishedAsk.room_id)
                    .unwrap_or(false)
                {
                    roomManagerState.player_to_room.remove(&playerId);
                }
            }
        }
        for playerId in centerGomokuRoomFinishedAsk.player_ids {
            if roomManagerState
                .player_to_room
                .get(&playerId)
                .map(|roomRoute| roomRoute.room_id == centerGomokuRoomFinishedAsk.room_id)
                .unwrap_or(false)
            {
                roomManagerState.player_to_room.remove(&playerId);
            }
        }
        Ok(CenterGomokuRoomFinishedAnswer { ok: true })
    }

    /// 清理 expireAt <= cutoffMillis 的过期五子棋棋谱文档
    pub async fn clean_expired_replays(&self, cutoffMillis: i64) -> anyhow::Result<u64> {
        let actualCutoffMillis = if cutoffMillis > 0 {
            cutoffMillis
        } else {
            GameClock::global().now_millis()
        };
        let queryFilter = doc! {
            common::db::DbGomokuReplay::FIELD_EXPIRE_AT: { "$lte": BsonDateTime::from_millis(actualCutoffMillis) }
        };
        let deletedCount = Db::global().db_gomoku_replay.delete_many(queryFilter).await?;
        if deletedCount > 0 {
            info!(
                "已清理过期五子棋棋谱: cutoff={}ms, deleted={}",
                actualCutoffMillis, deletedCount
            );
        }
        Ok(deletedCount)
    }
}
