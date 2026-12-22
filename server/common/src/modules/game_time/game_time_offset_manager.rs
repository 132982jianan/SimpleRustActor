use crate::redis::{RedisKey, RedisManager};
use crate::time::GameClock;
use anyhow::{anyhow, Result};
use tracing::info;

const TIME_LOCK_SUFFIX: &str = "game_time_update";

/// 分布式逻辑时钟偏移持久化管理器（Redis SET NX EX 锁仅限此运维调时使用）
pub struct GameTimeOffsetManager;

impl GameTimeOffsetManager {
    pub async fn load_offset_from_redis() -> Result<i64> {
        let redis = RedisManager::global();
        let val = redis.get_string(RedisKey::GameTimeOffset.key()).await?;
        let offset = val
            .and_then(|s| s.trim().parse::<i64>().ok())
            .unwrap_or(0)
            .max(0);
        let _ = GameClock::global().apply_offset(offset, true);
        info!("已从 Redis 加载分布式逻辑时钟偏移: {}ms", offset);
        Ok(offset)
    }

    pub async fn try_acquire_update_lock() -> Result<bool> {
        let lock_key = format!("{}{}", RedisKey::Lock.key(), TIME_LOCK_SUFFIX);
        RedisManager::global().set_nx_ex(&lock_key, "1", 10).await
    }

    pub async fn release_update_lock() {
        let lock_key = format!("{}{}", RedisKey::Lock.key(), TIME_LOCK_SUFFIX);
        let _ = RedisManager::global().del(&lock_key).await;
    }

    pub async fn save_offset_to_redis(offset_millis: i64) -> Result<()> {
        if offset_millis < 0 {
            return Err(anyhow!("偏移量不能为负数"));
        }
        RedisManager::global()
            .set_string(RedisKey::GameTimeOffset.key(), &offset_millis.to_string())
            .await
    }
}
