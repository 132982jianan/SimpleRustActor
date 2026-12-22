use crate::client_message::PlayerRequestHandler;
use crate::modules::player::actor::PlayerActor;
use crate::modules::shop::ShopService;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::ShopBuyReq;

/*
 功能：处理免费每日领豆与模拟购豆请求。
 */
#[derive(Default, Injectable)]
pub struct ShopBuyHandler {
    // 商城领域服务：执行免费每日领豆与模拟购豆限购校验及资产发放
    #[inject]
    shop_service: Inject<ShopService>,
}

#[async_trait]
impl PlayerRequestHandler<ShopBuyReq> for ShopBuyHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        shopBuyRequest: ShopBuyReq,
    ) {
        self.shop_service
            .handle_shop_buy(playerActor, shopBuyRequest)
            .await;
    }
}
