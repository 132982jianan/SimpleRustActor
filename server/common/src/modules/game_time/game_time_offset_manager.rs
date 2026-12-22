use crate::di::Injectable;
use crate::redis::{RedisKey, RedisManager};
use crate::time::GameClock;
use anyhow::{anyhow, Result};
use tracing::info;

const TIME_LOCK_SUFFIX: &str = "game_time_update";

/// 分布式逻辑时钟偏移持久化管理器（Redis SET NX EX 锁仅限此运维调时使用）
#[derive(Default, Injectable)]
pub struct GameTimeOffsetManager;

impl GameTimeOffsetManager {
    pub async fn load_offset_from_redis(&self) -> Result<i64> {
        let redisManager = RedisManager::global();
        let storedValue = redisManager
            .get_string(RedisKey::GameTimeOffset.key())
            .await?;
        let offsetMillis = storedValue
            .and_then(|valueText| valueText.trim().parse::<i64>().ok())
            .unwrap_or(0)
            .max(0);
        let _ = GameClock::global().apply_offset(offsetMillis, true);
        info!("已从 Redis 加载分布式逻辑时钟偏移: {}ms", offsetMillis);
        Ok(offsetMillis)
    }

    pub async fn try_acquire_update_lock(&self) -> Result<bool> {
        let lockKey = format!("{}{}", RedisKey::Lock.key(), TIME_LOCK_SUFFIX);
        RedisManager::global().set_nx_ex(&lockKey, "1", 10).await
    }

    pub async fn release_update_lock(&self) {
        let lockKey = format!("{}{}", RedisKey::Lock.key(), TIME_LOCK_SUFFIX);
        let _ = RedisManager::global().del(&lockKey).await;
    }

    pub async fn save_offset_to_redis(&self, offsetMillis: i64) -> Result<()> {
        if offsetMillis < 0 {
            return Err(anyhow!("偏移量不能为负数"));
        }
        RedisManager::global()
            .set_string(RedisKey::GameTimeOffset.key(), &offsetMillis.to_string())
            .await
    }
}
