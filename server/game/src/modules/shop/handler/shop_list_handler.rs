use crate::client_message::PlayerRequestHandler;
use crate::modules::player::actor::PlayerActor;
use crate::modules::shop::ShopService;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::ShopListReq;

/*
 功能：处理查询商城货架请求。
 */
#[derive(Default, Injectable)]
pub struct ShopListHandler {
    // 商城领域服务：构建并返回玩家当日商城货架与已购额度
    #[inject]
    shop_service: Inject<ShopService>,
}

#[async_trait]
impl PlayerRequestHandler<ShopListReq> for ShopListHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        shopListRequest: ShopListReq,
    ) {
        self.shop_service
            .handle_shop_list(playerActor, shopListRequest)
            .await;
    }
}
