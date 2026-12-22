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

    /// 将业务分值与时间戳编码为 ZSet 浮点分值，确保同分按先达者优先排序
    pub fn encode_rank_score(scoreValue: i64, epochMillis: i64) -> f64 {
        let clampedMillis = epochMillis.max(1);
        let remainingMillis = (Self::RANK_TIME_UPPER_BOUND_MILLIS - clampedMillis).max(1);
        let fractionPart = (remainingMillis as f64) / (Self::RANK_TIME_UPPER_BOUND_MILLIS as f64);
        (scoreValue as f64) + fractionPart
    }

    /// 更新指定榜单 ZSet；若整数分值未变化则保留原有首次达成次序（重登不改变排名）
    pub async fn update_rank_score(
        &self,
        rankRedisKey: &str,
        playerId: i64,
        scoreValue: i64,
    ) -> Result<()> {
        // 1. 检查玩家当前榜内分值，整数分未变化则跳过以保留先达次序
        let redisManager = RedisManager::global();
        let memberKey = playerId.to_string();
        if let Some(existingScore) = redisManager.zscore(rankRedisKey, &memberKey).await? {
            if (existingScore.floor() as i64) == scoreValue {
                return Ok(());
            }
        }
        // 2. 读取 Redis 服务端时间戳编码复合分值并写入 ZSet
        let redisTimestampMillis = redisManager.current_redis_time_millis().await?;
        let encodedScore = Self::encode_rank_score(scoreValue, redisTimestampMillis);
        redisManager
            .zadd(rankRedisKey, &memberKey, encodedScore)
            .await
    }

    /// 更新排行榜玩家昵称与头像等展示元数据快照
    pub async fn update_player_meta(&self, playerMeta: &RankPlayerMeta) -> Result<()> {
        let serializedMeta = serde_json::to_string(playerMeta)?;
        RedisManager::global()
            .hset(
                RedisKey::RankPlayerMetaHash.key(),
                &playerMeta.player_id.to_string(),
                &serializedMeta,
            )
            .await
    }

    /// 查询指定排行榜前 N 名玩家及其整数业务分值
    pub async fn get_top_rank(
        &self,
        rankRedisKey: &str,
        entryLimit: usize,
    ) -> Result<Vec<RankStanding>> {
        // 1. 按分值降序从 Redis ZSet 拉取前 N 名原始条目
        let safeLimit = entryLimit.max(1);
        let rawEntries = RedisManager::global()
            .zrevrange_withscores(rankRedisKey, 0, (safeLimit - 1) as isize)
            .await?;
        // 2. 解析玩家 ID 与整数业务分值并组装榜单列表
        let mut rankStandings = Vec::with_capacity(rawEntries.len());
        for (memberKey, encodedScore) in rawEntries {
            if let Ok(playerId) = memberKey.parse::<i64>() {
                rankStandings.push(RankStanding {
                    player_id: playerId,
                    value: encodedScore.floor() as i64,
                });
            }
        }
        Ok(rankStandings)
    }

    /// 查询指定玩家在排行榜中的名次（从 1 开始，未上榜返回 0）
    pub async fn get_player_rank(&self, rankRedisKey: &str, playerId: i64) -> Result<i32> {
        let rankIndexOption = RedisManager::global()
            .zrevrank(rankRedisKey, &playerId.to_string())
            .await?;
        Ok(rankIndexOption
            .map(|rankIndex| (rankIndex + 1) as i32)
            .unwrap_or(0))
    }

    /// 批量查询多名玩家的排行榜展示元数据
    pub async fn get_rank_metas(
        &self,
        playerIds: &[i64],
    ) -> Result<HashMap<i64, RankPlayerMeta>> {
        // 1. 空列表直接返回，否则将玩家 ID 转为 Hash 字段键并执行 HMGET
        if playerIds.is_empty() {
            return Ok(HashMap::new());
        }
        let fieldKeys: Vec<String> = playerIds
            .iter()
            .map(|playerId| playerId.to_string())
            .collect();
        let metaValues = RedisManager::global()
            .hmget(RedisKey::RankPlayerMetaHash.key(), &fieldKeys)
            .await?;
        // 2. 反序列化各玩家展示元数据 JSON 并汇总为映射表
        let mut playerMetaMap = HashMap::new();
        for (playerId, metaJsonOption) in playerIds.iter().zip(metaValues.into_iter()) {
            if let Some(metaJson) = metaJsonOption {
                if let Ok(playerMeta) = serde_json::from_str::<RankPlayerMeta>(&metaJson) {
                    playerMetaMap.insert(*playerId, playerMeta);
                }
            }
        }
        Ok(playerMetaMap)
    }
}

impl Default for RankRedisManager {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for RankRedisManager {
    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }
}
