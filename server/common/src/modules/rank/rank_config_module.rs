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

    pub fn get_by_rank_type(&self, rank_type: RankType) -> Option<RankConfigEntry> {
        let rank_id = match rank_type {
            RankType::RankBeans => 2,
            RankType::RankScore | RankType::RankUnknown => 1,
        };
        self.snapshot.load().get(&rank_id).cloned()
    }

    pub fn get_by_id(&self, rank_id: i32) -> Option<RankConfigEntry> {
        self.snapshot.load().get(&rank_id).cloned()
    }
}

impl Default for RankConfigModule {
    fn default() -> Self {
        Self::new()
    }
}

impl ConfigModule for RankConfigModule {
    fn name(&self) -> &'static str {
        "RankConfigModule"
    }

    fn validate(&self, tables: &cfg::Tables) -> Result<()> {
        ensure!(
            tables.TbRankConfig.get(&1).is_some(),
            "RankConfig 缺少 rankId=1（积分榜）"
        );
        ensure!(
            tables.TbRankConfig.get(&2).is_some(),
            "RankConfig 缺少 rankId=2（豆子榜）"
        );
        for row in &tables.TbRankConfig.data_list {
            ensure!(!row.redisKey.trim().is_empty(), "排行榜 redisKey 不能为空");
            ensure!(row.defaultLimit > 0 && row.maxLimit >= row.defaultLimit, "排行榜查询条数非法");
        }
        Ok(())
    }

    fn apply(&self, tables: &Arc<cfg::Tables>) {
        let mut map = HashMap::new();
        for row in &tables.TbRankConfig.data_list {
            map.insert(
                row.rankId,
                RankConfigEntry {
                    rank_id: row.rankId,
                    name: row.name.clone(),
                    redis_key: row.redisKey.clone(),
                    default_limit: row.defaultLimit,
                    max_limit: row.maxLimit,
                    desc: row.desc.clone(),
                },
            );
        }
        self.snapshot.store(Arc::new(map));
    }
}
