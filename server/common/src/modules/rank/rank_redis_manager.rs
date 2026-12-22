use crate::redis::{RedisKey, RedisManager};
use crate::service::{Service, ServiceOrder};
use anyhow::Result;
use async_trait::async_trait;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

/// 排行榜玩家展示元数据快照（存于 Redis Hash `game:rank:meta`）
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RankPlayerMeta {
    pub player_id: i64,
    pub nickname: String,
    pub avatar_id: i32,
    pub frame_id: i32,
}

#[derive(Clone, Debug)]
pub struct RankStanding {
    pub player_id: i64,
    pub value: i64,
}

/// 排行榜 Redis ZSet 存储管理器（整数部分为业务分值，小数部分保留同分先达次序）
pub struct RankRedisManager;

impl RankRedisManager {
    /// 2100-01-01T00:00:00Z 对应的毫秒时间戳上界
    const RANK_TIME_UPPER_BOUND_MILLIS: i64 = 4_102_444_800_000;

    pub fn new() -> Self {
        Self
    }

    pub fn encode_rank_score(value: i64, epoch_millis: i64) -> f64 {
        let clamped = epoch_millis.max(1);
        let remaining = (Self::RANK_TIME_UPPER_BOUND_MILLIS - clamped).max(1);
        let fraction = (remaining as f64) / (Self::RANK_TIME_UPPER_BOUND_MILLIS as f64);
        (value as f64) + fraction
    }

    /// 更新指定榜单 ZSet；若整数分值未变化则保留原有首次达成次序（重登不改变排名）
    pub async fn update_rank_score(
        &self,
        rank_key: &str,
        player_id: i64,
        value: i64,
    ) -> Result<()> {
        let redis = RedisManager::global();
        let member = player_id.to_string();
        if let Some(existing) = redis.zscore(rank_key, &member).await? {
            if (existing.floor() as i64) == value {
                return Ok(());
            }
        }
        let ts = redis.current_redis_time_millis().await?;
        let encoded = Self::encode_rank_score(value, ts);
        redis.zadd(rank_key, &member, encoded).await
    }

    pub async fn update_player_meta(&self, meta: &RankPlayerMeta) -> Result<()> {
        let json = serde_json::to_string(meta)?;
        RedisManager::global()
            .hset(
                RedisKey::RankPlayerMetaHash.key(),
                &meta.player_id.to_string(),
                &json,
            )
            .await
    }

    pub async fn get_top_rank(&self, rank_key: &str, limit: usize) -> Result<Vec<RankStanding>> {
        let safe_limit = limit.max(1);
        let raw = RedisManager::global()
            .zrevrange_withscores(rank_key, 0, (safe_limit - 1) as isize)
            .await?;
        let mut out = Vec::with_capacity(raw.len());
        for (member, score) in raw {
            if let Ok(pid) = member.parse::<i64>() {
                out.push(RankStanding {
                    player_id: pid,
                    value: score.floor() as i64,
                });
            }
        }
        Ok(out)
    }

    pub async fn get_player_rank(&self, rank_key: &str, player_id: i64) -> Result<i32> {
        let rank_opt = RedisManager::global()
            .zrevrank(rank_key, &player_id.to_string())
            .await?;
        Ok(rank_opt.map(|idx| (idx + 1) as i32).unwrap_or(0))
    }

    pub async fn get_rank_metas(&self, player_ids: &[i64]) -> Result<HashMap<i64, RankPlayerMeta>> {
        if player_ids.is_empty() {
            return Ok(HashMap::new());
        }
        let fields: Vec<String> = player_ids.iter().map(|id| id.to_string()).collect();
        let values = RedisManager::global()
            .hmget(RedisKey::RankPlayerMetaHash.key(), &fields)
            .await?;
        let mut map = HashMap::new();
        for (pid, val_opt) in player_ids.iter().zip(values.into_iter()) {
            if let Some(json) = val_opt {
                if let Ok(meta) = serde_json::from_str::<RankPlayerMeta>(&json) {
                    map.insert(*pid, meta);
                }
            }
        }
        Ok(map)
    }
}

impl Default for RankRedisManager {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for RankRedisManager {
    fn name(&self) -> &'static str {
        "RankRedisManager"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }
}
