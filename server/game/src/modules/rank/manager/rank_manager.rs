use crate::modules::player::actor::PlayerActor;
use crate::modules::player::PlayerService;
use crate::modules::rank::manager::RankProtoManager;
use common::db::DbPlayer;
use common::di::{Inject, Injectable};
use common::modules::rank::{RankConfigModule, RankPlayerMeta, RankRedisManager};
use common::proto::proto::{ErrorCode, RankListReq, RankType};
use tracing::warn;

/*
 功能：双维度排行榜管理器（负责 Redis ZSet 排行榜读写与玩家元数据刷新）。
 */
#[derive(Default, Injectable)]
pub struct RankManager {
    // 玩家领域服务：用于向玩家客户端发送排行榜查询响应
    #[inject]
    player_service: Inject<PlayerService>,
    // 排行榜协议组装管理器：将 Redis 排行条目与元数据组装为客户端响应协议
    #[inject]
    rank_proto_manager: Inject<RankProtoManager>,
    // 排行榜配置模块：读取积分榜与豆子榜的 Redis Key 与 TopN 限制配置
    #[inject]
    rank_config: Inject<RankConfigModule>,
    // 排行榜 Redis 管理器：读写排行榜 ZSet 分数与玩家元数据 Hash
    #[inject]
    rank_redis_manager: Inject<RankRedisManager>,
}

impl RankManager {
    /// 同步刷新玩家的排行榜展示元数据及积分榜、豆子榜 Redis ZSet 分值
    pub async fn sync_player_ranks(&self, dbPlayer: &DbPlayer) {
        // 1. 刷新 Redis 中玩家的昵称与头像展示元数据快照
        let playerMeta = RankPlayerMeta {
            player_id: dbPlayer.player_id,
            nickname: dbPlayer.nickname.clone(),
            avatar_id: dbPlayer.avatar_id,
            frame_id: dbPlayer.frame_id,
        };
        if let Err(error) = self.rank_redis_manager.update_player_meta(&playerMeta).await {
            warn!("刷新排行榜玩家元数据失败: {:?}", error);
        }
        // 2. 分别更新积分榜与豆子榜对应的 Redis ZSet 分值
        if let Some(scoreRankConfig) = self.rank_config.get_by_rank_type(RankType::RankScore) {
            if let Err(error) = self
                .rank_redis_manager
                .update_rank_score(
                    &scoreRankConfig.redis_key,
                    dbPlayer.player_id,
                    dbPlayer.score as i64,
                )
                .await
            {
                warn!("刷新积分榜 ZSet 失败: {:?}", error);
            }
        }
        if let Some(beansRankConfig) = self.rank_config.get_by_rank_type(RankType::RankBeans) {
            if let Err(error) = self
                .rank_redis_manager
                .update_rank_score(&beansRankConfig.redis_key, dbPlayer.player_id, dbPlayer.beans)
                .await
            {
                warn!("刷新豆子榜 ZSet 失败: {:?}", error);
            }
        }
    }

    /// 处理客户端排行榜查询请求，聚合榜单数据与自身名次后下发响应
    pub async fn handle_rank_list(
        &self,
        playerActor: &mut PlayerActor,
        rankListRequest: RankListReq,
    ) {
        // 1. 解析目标榜单类型、读取配置并计算合法的 TopN 查询上限
        let Some(playerState) = playerActor.state() else {
            return;
        };
        let rankType =
            match RankType::try_from(rankListRequest.rank_type).unwrap_or(RankType::RankScore) {
                RankType::RankBeans => RankType::RankBeans,
                _ => RankType::RankScore,
            };
        let Some(rankConfig) = self.rank_config.get_by_rank_type(rankType) else {
            let errorResponse = self
                .rank_proto_manager
                .build_rank_list_error_resp(ErrorCode::ErrServerBusy, rankType);
            self.player_service
                .post_to_client(playerState, &errorResponse);
            return;
        };

        let entryLimit = if rankListRequest.top_n <= 0 {
            rankConfig.default_limit
        } else {
            rankListRequest.top_n.min(rankConfig.max_limit)
        } as usize;

        // 2. 从 Redis 拉取榜单 TopN 排名条目并批量补全玩家展示元数据
        let rankStandings = match self
            .rank_redis_manager
            .get_top_rank(&rankConfig.redis_key, entryLimit)
            .await
        {
            Ok(standings) => standings,
            Err(error) => {
                warn!("读取排行榜失败: {:?}", error);
                let errorResponse = self
                    .rank_proto_manager
                    .build_rank_list_error_resp(ErrorCode::ErrServerBusy, rankType);
                self.player_service
                    .post_to_client(playerState, &errorResponse);
                return;
            }
        };

        let playerIds: Vec<i64> = rankStandings
            .iter()
            .map(|standing| standing.player_id)
            .collect();
        let playerMetaMap = self
            .rank_redis_manager
            .get_rank_metas(&playerIds)
            .await
            .unwrap_or_default();

        // 3. 查询玩家自身名次与分值，组装排行榜响应并下发客户端
        let rankEntries = self
            .rank_proto_manager
            .build_rank_entries(rankStandings, &playerMetaMap);
        let myRank = self
            .rank_redis_manager
            .get_player_rank(&rankConfig.redis_key, playerState.player.player_id)
            .await
            .unwrap_or(0);
        let myScore = match rankType {
            RankType::RankBeans => playerState.player.beans,
            _ => playerState.player.score as i64,
        };

        let rankListResponse = self
            .rank_proto_manager
            .build_rank_list_resp(rankType, rankEntries, myRank, myScore);
        self.player_service
            .post_to_client(playerState, &rankListResponse);
    }
}
