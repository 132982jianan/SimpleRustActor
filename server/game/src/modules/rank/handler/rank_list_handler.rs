use crate::client_message::PlayerRequestHandler;
use crate::modules::player::actor::PlayerActor;
use crate::modules::rank::RankService;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::RankListReq;

/*
 功能：处理排行榜查询请求（支持积分榜与豆子榜）。
 */
#[derive(Default, Injectable)]
pub struct RankListHandler {
    // 排行榜领域服务：查询积分榜或豆子榜 TopN 及玩家自身实时排名
    #[inject]
    rank_service: Inject<RankService>,
}

#[async_trait]
impl PlayerRequestHandler<RankListReq> for RankListHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        rankListRequest: RankListReq,
    ) {
        self.rank_service
            .handle_rank_list(playerActor, rankListRequest)
            .await;
    }
}
