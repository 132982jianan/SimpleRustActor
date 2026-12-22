use crate::client_message::AccountRequestHandler;
use crate::modules::account::actor::AccountActor;
use crate::modules::account::AccountService;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::SectorListReq;

/*
 功能：接收获取区服列表请求（对齐 SimpleKtActor account/handler/MsgSectorListHandler）。
 */
#[derive(Default, Injectable)]
pub struct SectorListHandler {
    // 账号领域服务：构建并返回固定 1 服的区服信息列表
    #[inject]
    account_service: Inject<AccountService>,
}

#[async_trait]
impl AccountRequestHandler<SectorListReq> for SectorListHandler {
    async fn handle_request(
        &self,
        accountActor: &mut AccountActor,
        sectorListRequest: SectorListReq,
    ) {
        self.account_service
            .handle_sector_list(accountActor, sectorListRequest)
            .await;
    }
}
