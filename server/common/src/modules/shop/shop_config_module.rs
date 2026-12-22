use crate::modules::config::ConfigModule;
use anyhow::{ensure, Result};
use arc_swap::ArcSwap;
use std::collections::HashMap;
use std::sync::Arc;

#[derive(Clone, Debug)]
pub struct ShopConfigEntry {
    pub shop_id: i32,
    pub name: String,
    pub price_fen: i32,
    pub beans: i64,
    pub daily_limit: i32,
    pub icon_key: String,
    pub sort_order: i32,
}

#[derive(Clone, Debug, Default)]
struct ShopConfigSnapshot {
    ordered: Vec<ShopConfigEntry>,
    by_id: HashMap<i32, ShopConfigEntry>,
}

/// 商城商品配置模块（来自 ShopConfig.xlsx，支持免费每日领豆与模拟购豆热重载）
pub struct ShopConfigModule {
    snapshot: ArcSwap<ShopConfigSnapshot>,
}

impl ShopConfigModule {
    pub fn new() -> Self {
        Self {
            snapshot: ArcSwap::from_pointee(ShopConfigSnapshot::default()),
        }
    }

    pub fn list_ordered(&self) -> Vec<ShopConfigEntry> {
        self.snapshot.load().ordered.clone()
    }

    pub fn get(&self, shopId: i32) -> Option<ShopConfigEntry> {
        self.snapshot.load().by_id.get(&shopId).cloned()
    }
}

impl Default for ShopConfigModule {
    fn default() -> Self {
        Self::new()
    }
}

impl ConfigModule for ShopConfigModule {
    fn name(&self) -> &'static str {
        "ShopConfigModule"
    }

    fn validate(&self, configTables: &cfg::Tables) -> Result<()> {
        for shopRow in &configTables.TbShopConfig.data_list {
            ensure!(shopRow.shopId > 0, "商品 shopId 必须 > 0");
            ensure!(shopRow.priceFen >= 0, "商品 priceFen 不能为负");
            ensure!(shopRow.beans > 0, "商品 beans 必须 > 0");
            ensure!(shopRow.dailyLimit > 0, "商品 dailyLimit 必须 > 0");
        }
        Ok(())
    }

    fn apply(&self, configTables: &Arc<cfg::Tables>) {
        let mut orderedEntries: Vec<ShopConfigEntry> = configTables
            .TbShopConfig
            .data_list
            .iter()
            .map(|shopRow| ShopConfigEntry {
                shop_id: shopRow.shopId,
                name: shopRow.name.clone(),
                price_fen: shopRow.priceFen,
                beans: shopRow.beans,
                daily_limit: shopRow.dailyLimit,
                icon_key: shopRow.iconKey.clone(),
                sort_order: shopRow.sortOrder,
            })
            .collect();
        orderedEntries.sort_by_key(|shopEntry| (shopEntry.sort_order, shopEntry.shop_id));
        let entriesById = orderedEntries
            .iter()
            .map(|shopEntry| (shopEntry.shop_id, shopEntry.clone()))
            .collect();
        self.snapshot.store(Arc::new(ShopConfigSnapshot {
            ordered: orderedEntries,
            by_id: entriesById,
        }));
    }
}
