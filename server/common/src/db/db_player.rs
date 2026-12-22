use crate::db::model::GomokuStats;
use crate::mongo::DbDocument;
use crate::proto::proto::{HeadProfile, PlayerBrief};
use bson::DateTime as BsonDateTime;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

/// 玩家主档集合文档（无通用背包抽象层，直接持有 beans 与 score）
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DbPlayer {
    #[serde(rename = "_id")]
    pub player_id: i64,
    pub account_id: String,
    pub sector_id: i32,
    pub nickname: String,
    #[serde(default = "default_avatar")]
    pub avatar_id: i32,
    #[serde(default = "default_frame")]
    pub frame_id: i32,
    pub beans: i64,
    pub score: i32,
    #[serde(default)]
    pub gomoku_stats: GomokuStats,
    /// 按上海逻辑日期记录商城已购次数：dayKey -> (shopId字符串 -> purchasedCount)
    #[serde(default)]
    pub shop_daily_purchased: HashMap<String, HashMap<String, i32>>,
    #[serde(default)]
    pub last_module_sync_day: String,
    pub created_at: BsonDateTime,
    pub updated_at: BsonDateTime,
}

fn default_avatar() -> i32 {
    1
}

fn default_frame() -> i32 {
    1
}

impl DbPlayer {
    pub fn to_brief(&self, online: bool) -> PlayerBrief {
        PlayerBrief {
            player_id: self.player_id,
            nickname: self.nickname.clone(),
            score: self.score,
            beans: self.beans,
            online,
            head: Some(HeadProfile {
                avatar_id: self.avatar_id,
                frame_id: self.frame_id,
            }),
            gomoku_stats: Some(self.gomoku_stats.to_proto()),
            sector_id: self.sector_id,
        }
    }

    pub fn shop_purchased_count(&self, dayKey: &str, shopId: i32) -> i32 {
        self.shop_daily_purchased
            .get(dayKey)
            .and_then(|dailyCounts| dailyCounts.get(&shopId.to_string()))
            .copied()
            .unwrap_or(0)
    }

    pub fn inc_shop_purchased(&mut self, dayKey: &str, shopId: i32) -> i32 {
        let dailyCounts = self
            .shop_daily_purchased
            .entry(dayKey.to_string())
            .or_default();
        let countEntry = dailyCounts.entry(shopId.to_string()).or_insert(0);
        *countEntry += 1;
        *countEntry
    }
}

impl DbDocument for DbPlayer {
    type Id = i64;

    fn collection_name() -> &'static str {
        "Player"
    }

    fn id(&self) -> Self::Id {
        self.player_id
    }
}
