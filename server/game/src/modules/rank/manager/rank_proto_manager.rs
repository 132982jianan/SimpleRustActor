use common::di::Injectable;
use common::modules::rank::{RankPlayerMeta, RankStanding};
use common::proto::proto::{ErrorCode, RankEntry, RankListResp, RankType};
use std::collections::HashMap;

/*
 功能：排行榜领域 Protobuf 协议组装管理器，负责将 Redis 排行条目与元数据转换为客户端响应协议。
 */
#[derive(Default, Injectable)]
pub struct RankProtoManager;

impl RankProtoManager {
    /// 将排行榜条目与玩家元数据组装为 RankEntry 列表
    pub fn build_rank_entries(
        &self,
        rankStandings: Vec<RankStanding>,
        playerMetaMap: &HashMap<i64, RankPlayerMeta>,
    ) -> Vec<RankEntry> {
        // 1. 遍历有序榜单结果并关联玩家展示元数据，生成 1 起始的 RankEntry 列表
        rankStandings
            .into_iter()
            .enumerate()
            .map(|(index, standing)| {
                let nickname = playerMetaMap
                    .get(&standing.player_id)
                    .map(|playerMeta| playerMeta.nickname.clone())
                    .unwrap_or_else(|| format!("棋手{}", standing.player_id));
                RankEntry {
                    rank: (index + 1) as i32,
                    player_id: standing.player_id,
                    nickname,
                    score: standing.value,
                }
            })
            .collect()
    }

    /// 构建排行榜查询成功响应协议
    pub fn build_rank_list_resp(
        &self,
        rankType: RankType,
        rankEntries: Vec<RankEntry>,
        myRank: i32,
        myScore: i64,
    ) -> RankListResp {
        // 1. 封装排行榜成功错误码、榜单条目及玩家自身名次与分值
        RankListResp {
            code: ErrorCode::ErrOk as i32,
            rank_type: rankType as i32,
            entries: rankEntries,
            my_rank: myRank,
            my_score: myScore,
        }
    }

    /// 构建排行榜查询失败响应协议
    pub fn build_rank_list_error_resp(
        &self,
        errorCode: ErrorCode,
        rankType: RankType,
    ) -> RankListResp {
        RankListResp {
            code: errorCode as i32,
            rank_type: rankType as i32,
            entries: Vec::new(),
            my_rank: 0,
            my_score: 0,
        }
    }
}
