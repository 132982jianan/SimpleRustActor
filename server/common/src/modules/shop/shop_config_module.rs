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

    pub fn get(&self, shop_id: i32) -> Option<ShopConfigEntry> {
        self.snapshot.load().by_id.get(&shop_id).cloned()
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

    fn validate(&self, tables: &cfg::Tables) -> Result<()> {
        for row in &tables.TbShopConfig.data_list {
            ensure!(row.shopId > 0, "商品 shopId 必须 > 0");
            ensure!(row.priceFen >= 0, "商品 priceFen 不能为负");
            ensure!(row.beans > 0, "商品 beans 必须 > 0");
            ensure!(row.dailyLimit > 0, "商品 dailyLimit 必须 > 0");
        }
        Ok(())
    }

    fn apply(&self, tables: &Arc<cfg::Tables>) {
        let mut ordered: Vec<ShopConfigEntry> = tables
            .TbShopConfig
            .data_list
            .iter()
            .map(|r| ShopConfigEntry {
                shop_id: r.shopId,
                name: r.name.clone(),
                price_fen: r.priceFen,
                beans: r.beans,
                daily_limit: r.dailyLimit,
                icon_key: r.iconKey.clone(),
                sort_order: r.sortOrder,
            })
            .collect();
        ordered.sort_by_key(|e| (e.sort_order, e.shop_id));
        let by_id = ordered.iter().map(|e| (e.shop_id, e.clone())).collect();
        self.snapshot
            .store(Arc::new(ShopConfigSnapshot { ordered, by_id }));
    }
}
