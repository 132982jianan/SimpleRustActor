use crate::modules::player::actor::PlayerActorState;
use common::di::{Inject, Injectable};
use common::modules::shop::ShopConfigModule;
use common::proto::proto::{
    ErrorCode, ShopBuyResp, ShopItem, ShopListResp, ShopShelf, ShopShelfPush,
};
use common::time::GameClock;
use std::collections::HashMap;

/*
 功能：商城领域 Protobuf 协议组装管理器，统一构建货架视图、列表响应、购豆响应与推送消息。
 */
#[derive(Default, Injectable)]
pub struct ShopProtoManager {
    // 商城配置模块：读取排序后的商城配置表用于构建当日货架列表
    #[inject]
    shop_config: Inject<ShopConfigModule>,
}

impl ShopProtoManager {
    /// 按业务日期与当日已购次数映射构建商城货架协议
    pub fn build_shelf_from_map(
        &self,
        businessDay: &str,
        purchasedMap: &HashMap<String, HashMap<String, i32>>,
    ) -> ShopShelf {
        // 1. 按序遍历商城配置表并关联玩家当日已购次数，生成货架商品列表
        let dayRecord = purchasedMap.get(businessDay);
        let shopItems = self
            .shop_config
            .list_ordered()
            .into_iter()
            .map(|shopEntry| {
                let purchasedCount = dayRecord
                    .and_then(|countMap| countMap.get(&shopEntry.shop_id.to_string()))
                    .copied()
                    .unwrap_or(0);
                ShopItem {
                    shop_id: shopEntry.shop_id,
                    name: shopEntry.name,
                    price_fen: shopEntry.price_fen,
                    beans: shopEntry.beans,
                    daily_limit: shopEntry.daily_limit,
                    purchased: purchasedCount,
                    icon_key: shopEntry.icon_key,
                }
            })
            .collect();
        // 2. 封装业务日期与商品列表为 ShopShelf 协议对象
        ShopShelf {
            day: businessDay.to_string(),
            items: shopItems,
        }
    }

    /// 按当前逻辑日期与玩家状态构建商城货架协议
    pub fn build_shelf(&self, playerState: &PlayerActorState) -> ShopShelf {
        let businessDay = GameClock::global().day_key();
        self.build_shelf_from_map(&businessDay, &playerState.player.shop_daily_purchased)
    }

    /// 构建商城货架同步推送协议
    pub fn build_shop_shelf_push(&self, shopShelf: ShopShelf) -> ShopShelfPush {
        ShopShelfPush {
            shelf: Some(shopShelf),
        }
    }

    /// 构建商城货架查询响应协议
    pub fn build_shop_list_resp(&self, errorCode: ErrorCode, shopShelf: ShopShelf) -> ShopListResp {
        ShopListResp {
            code: errorCode as i32,
            shelf: Some(shopShelf),
        }
    }

    /// 构建商城领豆/购豆结果响应协议
    pub fn build_shop_buy_resp(
        &self,
        errorCode: ErrorCode,
        shopShelf: ShopShelf,
        addedBeans: i64,
    ) -> ShopBuyResp {
        ShopBuyResp {
            code: errorCode as i32,
            shelf: Some(shopShelf),
            added_beans: addedBeans,
        }
    }
}
