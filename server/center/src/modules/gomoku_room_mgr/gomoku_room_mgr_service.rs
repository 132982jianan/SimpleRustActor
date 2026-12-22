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

    async fn on_game_time_changed(&self, _newOffsetMillis: i64, newGameTimeMillis: i64) {
        if let Err(cleanError) =
            GomokuRoomMgrManager::clean_expired_replays(newGameTimeMillis).await
        {
            warn!("调时触发过期五子棋棋谱清理失败: {:?}", cleanError);
        }
    }
}

impl GomokuRoomMgrService {
    pub fn new() -> Self {
        Self
    }

    /// 调用 GomokuRoomMgrActor 登记新建五子棋房间与玩家路由映射
    pub async fn call_gomoku_room_mgr_actor_register(
        &self,
        roomId: i64,
        roomNodeId: i32,
        playerIds: Vec<i64>,
    ) -> bool {
        ActorManager::global()
            .call_proto::<GomokuRoomMgrActorId, GomokuRoomMgrActorState, _, GomokuRoomMgrRegisterAnswer>(
                GomokuRoomMgrActorId,
                GomokuRoomMgrRegisterAsk {
                    room_id: roomId,
                    room_node_id: roomNodeId,
                    player_ids: playerIds,
                },
            )
            .await
            .map(|registerAnswer| registerAnswer.ok)
            .unwrap_or(false)
    }

    /// 调用 GomokuRoomMgrActor 查询玩家当前所在的活跃五子棋房间路由
    pub async fn call_gomoku_room_mgr_actor_query_player(
        &self,
        playerId: i64,
    ) -> Option<GomokuRoomMgrQueryPlayerAnswer> {
        ActorManager::global()
            .call_proto::<GomokuRoomMgrActorId, GomokuRoomMgrActorState, _, _>(
                GomokuRoomMgrActorId,
                GomokuRoomMgrQueryPlayerAsk {
                    player_id: playerId,
                },
            )
            .await
    }

    /// 调用 GomokuRoomMgrActor 清理已终局五子棋房间的路由索引
    pub async fn call_gomoku_room_mgr_actor_room_finished(
        &self,
        centerGomokuRoomFinishedAsk: CenterGomokuRoomFinishedAsk,
    ) -> bool {
        ActorManager::global()
            .call_proto::<GomokuRoomMgrActorId, GomokuRoomMgrActorState, _, CenterGomokuRoomFinishedAnswer>(
                GomokuRoomMgrActorId,
                centerGomokuRoomFinishedAsk,
            )
            .await
            .map(|finishedAnswer| finishedAnswer.ok)
            .unwrap_or(false)
    }

    pub async fn clean_expired_replays(&self, cutoffMillis: i64) -> Result<u64> {
        GomokuRoomMgrManager::clean_expired_replays(cutoffMillis).await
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
            let mut cleanupInterval = tokio::time::interval(Duration::from_secs(300));
            loop {
                cleanupInterval.tick().await;
                let nowMillis = GameClock::global().now_millis();
                if let Err(cleanError) =
                    GomokuRoomMgrManager::clean_expired_replays(nowMillis).await
                {
                    warn!("定时清理过期五子棋棋谱失败: {:?}", cleanError);
                }
            }
        });
        Ok(())
    }
}
