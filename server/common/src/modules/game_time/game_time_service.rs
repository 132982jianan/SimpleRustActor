use crate::modules::game_time::GameTimeOffsetManager;
use crate::service::{Service, ServiceOrder};
use crate::time::GameClock;
use anyhow::Result;
use async_trait::async_trait;

/// 分布式逻辑时间服务（负责启动恢复与运行时应用偏移）
pub struct GameTimeService;

impl GameTimeService {
    pub fn new() -> Self {
        Self
    }

    pub async fn load_offset(&self) -> Result<i64> {
        GameTimeOffsetManager::load_offset_from_redis().await
    }

    pub fn apply_local_offset(&self, offset_millis: i64, force_reset: bool) -> Result<i64, String> {
        GameClock::global().apply_offset(offset_millis, force_reset)
    }
}

impl Default for GameTimeService {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for GameTimeService {
    fn name(&self) -> &'static str {
        "GameTimeService"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }
}
