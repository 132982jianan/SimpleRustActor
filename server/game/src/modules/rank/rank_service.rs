use crate::modules::player::actor::PlayerActor;
use crate::modules::rank::manager::RankManager;
use async_trait::async_trait;
use common::db::DbPlayer;
use common::di::{Inject, Injectable};
use common::proto::proto::RankListReq;
use common::service::{Service, ServiceOrder};

/*
 功能：排行榜领域对外唯一服务入口。
 */
#[derive(Default, Injectable)]
pub struct RankService {
    // 排行榜核心管理器：执行 Redis ZSet 排行榜查询与同步逻辑
    #[inject]
    rank_manager: Inject<RankManager>,
}

impl RankService {
    /// 处理排行榜查询请求
    pub async fn handle_rank_list(
        &self,
        playerActor: &mut PlayerActor,
        rankListRequest: RankListReq,
    ) {
        self.rank_manager
            .handle_rank_list(playerActor, rankListRequest)
            .await;
    }

    /// 同步玩家积分榜与豆子榜至 Redis ZSet 与元数据 Hash
    pub async fn sync_player_ranks(&self, dbPlayer: &DbPlayer) {
        self.rank_manager.sync_player_ranks(dbPlayer).await;
    }
}

#[async_trait]
impl Service for RankService {
    fn name(&self) -> &'static str {
        "RankService"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }
}
