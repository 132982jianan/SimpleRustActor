use crate::modules::gomoku_room_mgr::actor::{GomokuRoomMgrActorId, GomokuRoomMgrActorState};
use crate::modules::gomoku_room_mgr::manager::GomokuRoomMgrManager;
use anyhow::Result;
use async_trait::async_trait;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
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
#[derive(Default, Injectable)]
pub struct GomokuRoomMgrService {
    // 组合式 Actor 管理器：向全局单例 GomokuRoomMgrActor 派发房间登记、查询与终局清理消息
    #[inject]
    actor_manager: Inject<ActorManager>,
    // 房间路由与棋谱清理管理器：执行定时与调时触发的 72 小时过期五子棋棋谱清理
    #[inject]
    gomoku_room_mgr_manager: Inject<GomokuRoomMgrManager>,
}

struct ReplayCleanupTimeListener {
    gomoku_room_mgr_manager: Arc<GomokuRoomMgrManager>,
}

#[async_trait]
impl GameTimeListener for ReplayCleanupTimeListener {
    async fn on_game_time_changed(&self, _newOffsetMillis: i64, newGameTimeMillis: i64) {
        if let Err(cleanError) = self
            .gomoku_room_mgr_manager
            .clean_expired_replays(newGameTimeMillis)
            .await
        {
            warn!("调时触发过期五子棋棋谱清理失败: {:?}", cleanError);
        }
    }
}

impl GomokuRoomMgrService {
    /// 调用 GomokuRoomMgrActor 登记新建五子棋房间与玩家路由映射
    pub async fn call_gomoku_room_mgr_actor_register(
        &self,
        roomId: i64,
        roomNodeId: i32,
        playerIds: Vec<i64>,
    ) -> bool {
        // 1. 构造房间路由登记消息并投递至 GomokuRoomMgrActor，返回是否登记成功
        self.actor_manager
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
        self.actor_manager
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
        self.actor_manager
            .call_proto::<GomokuRoomMgrActorId, GomokuRoomMgrActorState, _, CenterGomokuRoomFinishedAnswer>(
                GomokuRoomMgrActorId,
                centerGomokuRoomFinishedAsk,
            )
            .await
            .map(|finishedAnswer| finishedAnswer.ok)
            .unwrap_or(false)
    }

    /// 清理指定截止时间前已过期的五子棋棋谱记录
    pub async fn clean_expired_replays(&self, cutoffMillis: i64) -> Result<u64> {
        self.gomoku_room_mgr_manager
            .clean_expired_replays(cutoffMillis)
            .await
    }
}

#[async_trait]
impl Service for GomokuRoomMgrService {
    async fn on_after_init(&self) -> Result<()> {
        let roomManagerForListener = self.gomoku_room_mgr_manager.arc();
        GameClock::global().register_listener(Arc::new(ReplayCleanupTimeListener {
            gomoku_room_mgr_manager: roomManagerForListener,
        }));
        // 启动定时清理过期 72h 棋谱任务（每 5 分钟执行一次）
        let roomManagerForTask = self.gomoku_room_mgr_manager.arc();
        tokio::spawn(async move {
            let mut cleanupInterval = tokio::time::interval(Duration::from_secs(300));
            loop {
                cleanupInterval.tick().await;
                let nowMillis = GameClock::global().now_millis();
                if let Err(cleanError) = roomManagerForTask.clean_expired_replays(nowMillis).await {
                    warn!("定时清理过期五子棋棋谱失败: {:?}", cleanError);
                }
            }
        });
        Ok(())
    }
}
