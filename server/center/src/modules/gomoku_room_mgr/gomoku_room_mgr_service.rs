use crate::modules::gomoku_room_mgr::actor::{GomokuRoomMgrActorId, GomokuRoomMgrActorState};
use crate::modules::gomoku_room_mgr::manager::GomokuRoomMgrManager;
use anyhow::Result;
use async_trait::async_trait;
use common::actor::ActorManager;
use common::proto::rpc::{
    CenterGomokuRoomFinishedAnswer, CenterGomokuRoomFinishedAsk, GomokuRoomMgrQueryPlayerAnswer,
    GomokuRoomMgrQueryPlayerAsk, GomokuRoomMgrRegisterAnswer, GomokuRoomMgrRegisterAsk,
};
use common::service::Service;
use common::time::{GameClock, GameTimeListener};
use std::sync::Arc;
use std::time::Duration;
use tracing::warn;

/// 五子棋房间路由与 72h 过期棋谱清理领域服务
pub struct GomokuRoomMgrService;

struct ReplayCleanupTimeListener;

#[async_trait]
impl GameTimeListener for ReplayCleanupTimeListener {
    fn name(&self) -> &'static str {
        "CenterReplayCleanupTimeListener"
    }

    async fn on_game_time_changed(&self, _new_offset_millis: i64, new_game_time_millis: i64) {
        if let Err(err) = GomokuRoomMgrManager::clean_expired_replays(new_game_time_millis).await {
            warn!("调时触发过期五子棋棋谱清理失败: {:?}", err);
        }
    }
}

impl GomokuRoomMgrService {
    pub fn new() -> Self {
        Self
    }

    pub async fn register_room(&self, room_id: i64, room_node_id: i32, player_ids: Vec<i64>) -> bool {
        ActorManager::global()
            .call_proto::<GomokuRoomMgrActorId, GomokuRoomMgrActorState, _, GomokuRoomMgrRegisterAnswer>(
                GomokuRoomMgrActorId,
                GomokuRoomMgrRegisterAsk {
                    room_id,
                    room_node_id,
                    player_ids,
                },
            )
            .await
            .map(|a| a.ok)
            .unwrap_or(false)
    }

    pub async fn query_player_room(&self, player_id: i64) -> Option<GomokuRoomMgrQueryPlayerAnswer> {
        ActorManager::global()
            .call_proto::<GomokuRoomMgrActorId, GomokuRoomMgrActorState, _, _>(
                GomokuRoomMgrActorId,
                GomokuRoomMgrQueryPlayerAsk { player_id },
            )
            .await
    }

    pub async fn finish_room(&self, ask: CenterGomokuRoomFinishedAsk) -> bool {
        ActorManager::global()
            .call_proto::<GomokuRoomMgrActorId, GomokuRoomMgrActorState, _, CenterGomokuRoomFinishedAnswer>(
                GomokuRoomMgrActorId,
                ask,
            )
            .await
            .map(|a| a.ok)
            .unwrap_or(false)
    }

    pub async fn clean_expired_replays(&self, cutoff_millis: i64) -> Result<u64> {
        GomokuRoomMgrManager::clean_expired_replays(cutoff_millis).await
    }
}

impl Default for GomokuRoomMgrService {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for GomokuRoomMgrService {
    fn name(&self) -> &'static str {
        "GomokuRoomMgrService"
    }

    async fn on_after_init(&self) -> Result<()> {
        GameClock::global().register_listener(Arc::new(ReplayCleanupTimeListener));
        // 启动定时清理过期 72h 棋谱任务（每 5 分钟执行一次）
        tokio::spawn(async {
            let mut interval = tokio::time::interval(Duration::from_secs(300));
            loop {
                interval.tick().await;
                let now = GameClock::global().now_millis();
                if let Err(err) = GomokuRoomMgrManager::clean_expired_replays(now).await {
                    warn!("定时清理过期五子棋棋谱失败: {:?}", err);
                }
            }
        });
        Ok(())
    }
}
