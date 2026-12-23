use crate::cfg;
use crate::modules::config::ConfigModule;
use crate::proto::proto::RankType;
use anyhow::{ensure, Result};
use arc_swap::ArcSwap;
use std::collections::HashMap;
use std::sync::Arc;

#[derive(Clone, Debug)]
pub struct RankConfigEntry {
    pub rank_id: i32,
    pub name: String,
    pub redis_key: String,
    pub default_limit: i32,
    pub max_limit: i32,
    pub desc: String,
}

/// 排行榜配置模块（由 RankConfig.xlsx 驱动，ArcSwap 无锁快照）
pub struct RankConfigModule {
    snapshot: ArcSwap<HashMap<i32, RankConfigEntry>>,
}

impl RankConfigModule {
    pub fn new() -> Self {
        Self {
            snapshot: ArcSwap::from_pointee(HashMap::new()),
        }
    }

    pub fn get_by_rank_type(&self, rankType: RankType) -> Option<RankConfigEntry> {
        let rankId = match rankType {
            RankType::RankBeans => RankType::RankBeans as i32,
            RankType::RankScore | RankType::RankUnknown => RankType::RankScore as i32,
        };
        self.snapshot.load().get(&rankId).cloned()
    }

    pub fn get_by_id(&self, rankId: i32) -> Option<RankConfigEntry> {
        self.snapshot.load().get(&rankId).cloned()
    }
}

impl Default for RankConfigModule {
    fn default() -> Self {
        Self::new()
    }
}

impl ConfigModule for RankConfigModule {
    fn validate(&self, configTables: &cfg::Tables) -> Result<()> {
        let scoreRankId = RankType::RankScore as i32;
        let beansRankId = RankType::RankBeans as i32;
        ensure!(
            configTables.TbRankConfig.get(&scoreRankId).is_some(),
            "RankConfig 缺少 rankId={scoreRankId}（积分榜）"
        );
        ensure!(
            configTables.TbRankConfig.get(&beansRankId).is_some(),
            "RankConfig 缺少 rankId={beansRankId}（豆子榜）"
        );
        for rankRow in &configTables.TbRankConfig.data_list {
            ensure!(
                !rankRow.redisKey.trim().is_empty(),
                "排行榜 redisKey 不能为空"
            );
            ensure!(
                rankRow.defaultLimit > 0 && rankRow.maxLimit >= rankRow.defaultLimit,
                "排行榜查询条数非法"
            );
        }
        Ok(())
    }

    fn apply(&self, configTables: &Arc<cfg::Tables>) {
        let mut entryMap = HashMap::new();
        for rankRow in &configTables.TbRankConfig.data_list {
            entryMap.insert(
                rankRow.rankId,
                RankConfigEntry {
                    rank_id: rankRow.rankId,
                    name: rankRow.name.clone(),
                    redis_key: rankRow.redisKey.clone(),
                    default_limit: rankRow.defaultLimit,
                    max_limit: rankRow.maxLimit,
                    desc: rankRow.desc.clone(),
                },
            );
        }
        self.snapshot.store(Arc::new(entryMap));
    }
}
