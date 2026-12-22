use crate::client_message::PlayerRequestRegistry;
use crate::modules::player::actor::PlayerActor;
use crate::modules::rank::handler::RankListHandler;
use crate::modules::rank::manager::RankManager;
use anyhow::Result;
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
    // 玩家请求注册表：启动时注册排行榜查询协议处理器
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 排行榜核心管理器：执行 Redis ZSet 排行榜查询与同步逻辑
    #[inject]
    rank_manager: Inject<RankManager>,
    // 排行榜查询协议处理器：注册至请求分发中心
    #[inject]
    rank_list_handler: Inject<RankListHandler>,
}

impl RankService {
    /// 处理排行榜查询请求
    pub async fn handle_rank_list(&self, playerActor: &mut PlayerActor, rankListReq: RankListReq) {
        self.rank_manager
            .handle_rank_list(playerActor, rankListReq)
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

    async fn on_init(&self) -> Result<()> {
        self.request_registry
            .register_player(self.rank_list_handler.arc());
        Ok(())
    }
}
