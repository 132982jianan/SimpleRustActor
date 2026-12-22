use crate::modules::player::actor::{PlayerActor, PlayerActorState};
use crate::modules::player::PlayerService;
use crate::modules::rank::RankService;
use crate::modules::shop::manager::ShopProtoManager;
use common::di::{Inject, Injectable};
use common::modules::shop::ShopConfigModule;
use common::proto::proto::{ErrorCode, ShopBuyReq, ShopListReq};
use common::time::GameClock;

/*
 功能：商城核心管理器（负责免费每日领豆、模拟购豆、货架快照构建与每日限购校验）。
 */
#[derive(Default, Injectable)]
pub struct ShopManager {
    // 玩家领域服务：用于向玩家客户端下发商城响应、货架推送与最新资产同步
    #[inject]
    player_service: Inject<PlayerService>,
    // 商城协议组装管理器：统一构造商城货架、查询响应、购豆响应与推送协议
    #[inject]
    shop_proto_manager: Inject<ShopProtoManager>,
    // 商城配置模块：读取 Luban 商城配置表中的价格、豆子数量与每日限购上限
    #[inject]
    shop_config: Inject<ShopConfigModule>,
    // 排行榜领域服务：领豆/购豆变更豆子后立即同步玩家豆子榜排名
    #[inject]
    rank_service: Inject<RankService>,
}

impl ShopManager {
    /// 构建并向玩家客户端主动推送当前商城货架与今日限购状态
    pub fn push_shelf(&self, playerState: &PlayerActorState) {
        let shopShelf = self.shop_proto_manager.build_shelf(playerState);
        let shopShelfPush = self.shop_proto_manager.build_shop_shelf_push(shopShelf);
        self.player_service
            .post_to_client(playerState, &shopShelfPush);
    }

    /// 处理客户端商城货架列表查询请求并下发最新货架快照
    pub async fn handle_shop_list(
        &self,
        playerActor: &mut PlayerActor,
        _shopListRequest: ShopListReq,
    ) {
        // 1. 构建当前逻辑日的商城货架快照并下发商城列表响应
        let Some(playerState) = playerActor.state() else {
            return;
        };
        let shopShelf = self.shop_proto_manager.build_shelf(playerState);
        let shopListResponse = self
            .shop_proto_manager
            .build_shop_list_resp(ErrorCode::ErrOk, shopShelf);
        self.player_service
            .post_to_client(playerState, &shopListResponse);
    }

    /// 校验配置一致性与每日限购后执行领豆或购豆发奖、存盘与刷榜
    pub async fn handle_shop_buy(
        &self,
        playerActor: &mut PlayerActor,
        shopBuyRequest: ShopBuyReq,
    ) {
        // 1. 校验商品配置存在性、客户端快照一致性（防跨日/热重载错买）与每日限购上限
        let Some(playerState) = playerActor.state_mut() else {
            return;
        };
        let currentDay = GameClock::global().day_key();

        let Some(shopConfig) = self.shop_config.get(shopBuyRequest.shop_id) else {
            let shopShelf = self.shop_proto_manager.build_shelf(playerState);
            let shopBuyResponse = self.shop_proto_manager.build_shop_buy_resp(
                ErrorCode::ShopOfferChanged,
                shopShelf,
                0,
            );
            self.player_service
                .post_to_client(playerState, &shopBuyResponse);
            return;
        };

        let purchasedCount = playerState
            .player
            .shop_purchased_count(&currentDay, shopBuyRequest.shop_id);
        if shopBuyRequest.day != currentDay
            || shopBuyRequest.purchased != purchasedCount
            || shopBuyRequest.price_fen != shopConfig.price_fen
            || shopBuyRequest.beans != shopConfig.beans
        {
            let shopShelf = self.shop_proto_manager.build_shelf(playerState);
            let shopBuyResponse = self.shop_proto_manager.build_shop_buy_resp(
                ErrorCode::ShopOfferChanged,
                shopShelf,
                0,
            );
            self.player_service
                .post_to_client(playerState, &shopBuyResponse);
            return;
        }

        if purchasedCount >= shopConfig.daily_limit {
            let shopShelf = self.shop_proto_manager.build_shelf(playerState);
            let shopBuyResponse = self.shop_proto_manager.build_shop_buy_resp(
                ErrorCode::ShopDailyLimit,
                shopShelf,
                0,
            );
            self.player_service
                .post_to_client(playerState, &shopBuyResponse);
            return;
        }

        // 2. 累加当日已购次数与豆子资产，立即落盘 MongoDB 并刷新 Redis 排行榜
        playerState
            .player
            .inc_shop_purchased(&currentDay, shopBuyRequest.shop_id);
        playerState.player.beans += shopConfig.beans;
        playerState.mark_dirty();
        self.player_service.flush_player(playerState).await;
        self.rank_service
            .sync_player_ranks(&playerState.player)
            .await;

        // 3. 构建最新货架快照，下发购买结果响应与玩家资产同步推送
        let shopShelf = self.shop_proto_manager.build_shelf(playerState);
        let shopBuyResponse = self.shop_proto_manager.build_shop_buy_resp(
            ErrorCode::ErrOk,
            shopShelf,
            shopConfig.beans,
        );
        self.player_service
            .post_to_client(playerState, &shopBuyResponse);
        self.player_service.post_player_info_sync(playerState);
    }
}
