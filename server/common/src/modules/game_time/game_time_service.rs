use crate::di::{Inject, Injectable};
use crate::modules::game_time::GameTimeOffsetManager;
use crate::service::{Service, ServiceOrder};
use crate::time::GameClock;
use anyhow::Result;
use async_trait::async_trait;

/// 分布式逻辑时间服务（负责启动恢复与运行时应用偏移）
#[derive(Default, Injectable)]
pub struct GameTimeService {
    // 逻辑时钟偏移管理器：启动期从 Redis 恢复全服统一的逻辑时间偏移量
    #[inject]
    game_time_offset_manager: Inject<GameTimeOffsetManager>,
}

impl GameTimeService {
    pub async fn load_offset(&self) -> Result<i64> {
        self.game_time_offset_manager.load_offset_from_redis().await
    }

    pub fn apply_local_offset(&self, offsetMillis: i64, forceReset: bool) -> Result<i64, String> {
        GameClock::global().apply_offset(offsetMillis, forceReset)
    }
}

#[async_trait]
impl Service for GameTimeService {
    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }
}
