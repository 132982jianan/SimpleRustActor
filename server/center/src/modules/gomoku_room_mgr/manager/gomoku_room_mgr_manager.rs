use crate::modules::gomoku_room_mgr::actor::{GomokuRoomMgrActor, RoomRoute};
use bson::{doc, DateTime as BsonDateTime};
use common::mongo::Db;
use common::proto::rpc::{
    CenterGomokuRoomFinishedAnswer, CenterGomokuRoomFinishedAsk, GomokuRoomMgrQueryPlayerAnswer,
    GomokuRoomMgrQueryPlayerAsk, GomokuRoomMgrRegisterAnswer, GomokuRoomMgrRegisterAsk,
};
use common::time::GameClock;
use tracing::info;

/// 五子棋房间路由与 72 小时过期棋谱清理管理器
pub struct GomokuRoomMgrManager;

impl GomokuRoomMgrManager {
    pub async fn handle_register(
        ctx: &mut GomokuRoomMgrActor,
        ask: GomokuRoomMgrRegisterAsk,
    ) -> Result<GomokuRoomMgrRegisterAnswer, String> {
        let state = ctx.state_or_insert_with(Default::default);
        let route = RoomRoute {
            room_id: ask.room_id,
            room_node_id: ask.room_node_id,
        };
        for &pid in &ask.player_ids {
            state.player_to_room.insert(pid, route);
        }
        state.room_to_players.insert(ask.room_id, ask.player_ids);
        Ok(GomokuRoomMgrRegisterAnswer { ok: true })
    }

    pub async fn handle_query_player(
        ctx: &mut GomokuRoomMgrActor,
        ask: GomokuRoomMgrQueryPlayerAsk,
    ) -> Result<GomokuRoomMgrQueryPlayerAnswer, String> {
        let state = ctx.state_or_insert_with(Default::default);
        if let Some(route) = state.player_to_room.get(&ask.player_id) {
            Ok(GomokuRoomMgrQueryPlayerAnswer {
                in_room: true,
                room_id: route.room_id,
                room_node_id: route.room_node_id,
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
        ctx: &mut GomokuRoomMgrActor,
        ask: CenterGomokuRoomFinishedAsk,
    ) -> Result<CenterGomokuRoomFinishedAnswer, String> {
        let state = ctx.state_or_insert_with(Default::default);
        if let Some(pids) = state.room_to_players.remove(&ask.room_id) {
            for pid in pids {
                if state
                    .player_to_room
                    .get(&pid)
                    .map(|r| r.room_id == ask.room_id)
                    .unwrap_or(false)
                {
                    state.player_to_room.remove(&pid);
                }
            }
        }
        for pid in ask.player_ids {
            if state
                .player_to_room
                .get(&pid)
                .map(|r| r.room_id == ask.room_id)
                .unwrap_or(false)
            {
                state.player_to_room.remove(&pid);
            }
        }
        Ok(CenterGomokuRoomFinishedAnswer { ok: true })
    }

    /// 清理 expireAt <= cutoff 的过期五子棋棋谱文档
    pub async fn clean_expired_replays(cutoff_millis: i64) -> anyhow::Result<u64> {
        let actual_cutoff = if cutoff_millis > 0 {
            cutoff_millis
        } else {
            GameClock::global().now_millis()
        };
        let filter = doc! {
            "expireAt": { "$lte": BsonDateTime::from_millis(actual_cutoff) }
        };
        let deleted = Db::global().db_gomoku_replay.delete_many(filter).await?;
        if deleted > 0 {
            info!(
                "已清理过期五子棋棋谱: cutoff={}ms, deleted={}",
                actual_cutoff, deleted
            );
        }
        Ok(deleted)
    }
}
