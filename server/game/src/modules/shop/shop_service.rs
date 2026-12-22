use crate::client_message::PlayerRequestRegistry;
use crate::modules::event::PlayerSyncModuleDataEvent;
use crate::modules::player::actor::{PlayerActor, PlayerActorState};
use crate::modules::session::SessionService;
use crate::modules::shop::handler::{ShopBuyHandler, ShopListHandler};
use crate::modules::shop::manager::{ShopManager, ShopProtoManager};
use anyhow::Result;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::modules::event::EventService;
use common::proto::proto::{ShopBuyReq, ShopListReq};
use common::service::{Service, ServiceOrder};

/*
 功能：商城领域对外唯一服务入口，订阅登录同步事件并对外暴露业务接口。
 */
#[derive(Default, Injectable)]
pub struct ShopService {
    // 玩家请求注册表：启动时注册商城查询与购豆协议处理器
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 领域事件总线：订阅玩家登录模块同步事件以主动推送当日商城货架
    #[inject]
    event_service: Inject<EventService>,
    // 会话领域服务：在登录同步事件中直接向玩家会话推送商城货架消息
    #[inject]
    session_service: Inject<SessionService>,
    // 商城核心业务管理器：执行货架推送与限购购豆业务逻辑
    #[inject]
    shop_manager: Inject<ShopManager>,
    // 商城协议组装管理器：在登录事件回调中构建商城货架与推送协议
    #[inject]
    shop_proto_manager: Inject<ShopProtoManager>,
    // 商城货架查询协议处理器：注册至请求分发中心
    #[inject]
    shop_list_handler: Inject<ShopListHandler>,
    // 商城购豆协议处理器：注册至请求分发中心
    #[inject]
    shop_buy_handler: Inject<ShopBuyHandler>,
}

impl ShopService {
    /// 处理查询商城货架请求
    pub async fn handle_shop_list(&self, playerActor: &mut PlayerActor, shopListReq: ShopListReq) {
        self.shop_manager
            .handle_shop_list(playerActor, shopListReq)
            .await;
    }

    /// 处理免费每日领豆与模拟购豆请求
    pub async fn handle_shop_buy(&self, playerActor: &mut PlayerActor, shopBuyReq: ShopBuyReq) {
        self.shop_manager
            .handle_shop_buy(playerActor, shopBuyReq)
            .await;
    }

    /// 向玩家推送最新商城货架与今日已购额度
    pub fn push_shelf(&self, playerState: &PlayerActorState) {
        self.shop_manager.push_shelf(playerState);
    }
}

#[async_trait]
impl Service for ShopService {
    fn name(&self) -> &'static str {
        "ShopService"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }

    async fn on_init(&self) -> Result<()> {
        self.request_registry
            .register_player(self.shop_list_handler.arc());
        self.request_registry
            .register_player(self.shop_buy_handler.arc());

        let shopProtoManager = self.shop_proto_manager.arc();
        let sessionService = self.session_service.arc();
        self.event_service
            .subscribe::<PlayerSyncModuleDataEvent, _>("shop_login_sync", move |syncEvent| {
                let shopProtoManager = shopProtoManager.clone();
                let sessionService = sessionService.clone();
                let sessionId = syncEvent.session_id;
                let businessDay = syncEvent.day_key.clone();
                let purchasedMap = syncEvent.shop_daily_purchased.clone();
                Box::pin(async move {
                    let shopShelf =
                        shopProtoManager.build_shelf_from_map(&businessDay, &purchasedMap);
                    let shopShelfPush = shopProtoManager.build_shop_shelf_push(shopShelf);
                    sessionService.post_to_client(sessionId, &shopShelfPush);
                    Ok(())
                })
            });
        Ok(())
    }
}
