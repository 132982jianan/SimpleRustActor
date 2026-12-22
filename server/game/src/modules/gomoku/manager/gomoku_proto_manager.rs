use common::db::DbGomokuReplay;
use common::di::Injectable;
use common::proto::proto::{
    ErrorCode, GomokuDrawOfferResp, GomokuDrawRespondResp, GomokuMatchCancelResp,
    GomokuMatchStartResp, GomokuMatchSuccessPush, GomokuMoveResp, GomokuReplayListResp,
    GomokuReplayPlayResp, GomokuResignResp,
};
use common::proto::rpc::GameGomokuMatchSuccessAsk;

/*
 功能：五子棋玩家侧 Protobuf 协议组装管理器，统一封装匹配、对局操作与棋谱回放响应/推送协议。
 */
#[derive(Default, Injectable)]
pub struct GomokuProtoManager;

impl GomokuProtoManager {
    /// 构建开始五子棋匹配响应协议
    pub fn build_match_start_resp(
        &self,
        errorCode: i32,
        remainBeans: i64,
        queueSize: i32,
    ) -> GomokuMatchStartResp {
        GomokuMatchStartResp {
            code: errorCode,
            remain_beans: remainBeans,
            queue_size: queueSize,
        }
    }

    /// 构建取消五子棋匹配响应协议
    pub fn build_match_cancel_resp(&self, errorCode: i32, remainBeans: i64) -> GomokuMatchCancelResp {
        GomokuMatchCancelResp {
            code: errorCode,
            remain_beans: remainBeans,
        }
    }

    /// 构建五子棋匹配成功推送协议
    pub fn build_match_success_push(
        &self,
        matchSuccessAsk: &GameGomokuMatchSuccessAsk,
    ) -> GomokuMatchSuccessPush {
        GomokuMatchSuccessPush {
            room_id: matchSuccessAsk.room_id,
            opponent_id: matchSuccessAsk.opponent_id,
            opponent_name: matchSuccessAsk.opponent_name.clone(),
            my_color: matchSuccessAsk.my_color,
        }
    }

    /// 构建落子响应协议
    pub fn build_move_resp(&self, errorCode: ErrorCode) -> GomokuMoveResp {
        GomokuMoveResp {
            code: errorCode as i32,
        }
    }

    /// 构建认输响应协议
    pub fn build_resign_resp(&self, errorCode: ErrorCode) -> GomokuResignResp {
        GomokuResignResp {
            code: errorCode as i32,
        }
    }

    /// 构建发起求和响应协议
    pub fn build_draw_offer_resp(&self, errorCode: ErrorCode) -> GomokuDrawOfferResp {
        GomokuDrawOfferResp {
            code: errorCode as i32,
        }
    }

    /// 构建回应求和响应协议
    pub fn build_draw_respond_resp(&self, errorCode: ErrorCode) -> GomokuDrawRespondResp {
        GomokuDrawRespondResp {
            code: errorCode as i32,
        }
    }

    /// 构建历史棋谱列表成功响应协议
    pub fn build_replay_list_resp(
        &self,
        replayDocuments: &[DbGomokuReplay],
    ) -> GomokuReplayListResp {
        let replaySummaries = replayDocuments
            .iter()
            .map(|replayDocument| replayDocument.to_summary())
            .collect();
        GomokuReplayListResp {
            code: ErrorCode::ErrOk as i32,
            games: replaySummaries,
        }
    }

    /// 构建历史棋谱列表失败响应协议
    pub fn build_replay_list_error_resp(&self, errorCode: ErrorCode) -> GomokuReplayListResp {
        GomokuReplayListResp {
            code: errorCode as i32,
            games: Vec::new(),
        }
    }

    /// 构建单局棋谱完整回放响应协议
    pub fn build_replay_play_resp(&self, replayDocument: &DbGomokuReplay) -> GomokuReplayPlayResp {
        let replayActions = replayDocument
            .actions
            .iter()
            .map(|actionDocument| actionDocument.to_proto())
            .collect();
        GomokuReplayPlayResp {
            code: ErrorCode::ErrOk as i32,
            replay_id: replayDocument.replay_id,
            actions: replayActions,
        }
    }

    /// 构建单局棋谱回放不可用响应协议
    pub fn build_replay_play_error_resp(
        &self,
        errorCode: ErrorCode,
        replayId: i64,
    ) -> GomokuReplayPlayResp {
        GomokuReplayPlayResp {
            code: errorCode as i32,
            replay_id: replayId,
            actions: Vec::new(),
        }
    }
}
