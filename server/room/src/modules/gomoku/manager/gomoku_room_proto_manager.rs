use crate::modules::gomoku::actor::GomokuRoomActorState;
use common::di::Injectable;
use common::proto::proto::{
    ChatMessage, ChatMessagePush, GomokuDrawOfferPush, GomokuDrawResultPush, GomokuGameOverPush,
    GomokuGameOverReason, GomokuMovePush, GomokuMoveRecord, GomokuPieceColor,
    GomokuPlayerStatusPush, GomokuRoomSnapshotPush, GomokuSettleDetail,
};

/*
 功能：五子棋纯内存房间 Protobuf 协议组装管理器，统一封装房间快照、落子、状态、求和、聊天与终局结算推送。
 */
#[derive(Default, Injectable)]
pub struct GomokuRoomProtoManager;

impl GomokuRoomProtoManager {
    /// 构建五子棋房间全量快照推送协议
    pub fn build_room_snapshot_push(
        &self,
        roomState: &GomokuRoomActorState,
    ) -> GomokuRoomSnapshotPush {
        roomState.build_snapshot()
    }

    /// 构建五子棋对手在线/离线状态变更推送协议
    pub fn build_player_status_push(
        &self,
        roomId: i64,
        playerId: i64,
        online: bool,
    ) -> GomokuPlayerStatusPush {
        GomokuPlayerStatusPush {
            room_id: roomId,
            player_id: playerId,
            online,
        }
    }

    /// 构建五子棋落子广播推送协议
    pub fn build_move_push(
        &self,
        roomId: i64,
        moveRecord: GomokuMoveRecord,
        nextTurn: GomokuPieceColor,
    ) -> GomokuMovePush {
        GomokuMovePush {
            room_id: roomId,
            r#move: Some(moveRecord),
            next_turn: nextTurn as i32,
        }
    }

    /// 构建五子棋发起求和推送协议
    pub fn build_draw_offer_push(
        &self,
        roomId: i64,
        fromPlayerId: i64,
        fromNickname: String,
    ) -> GomokuDrawOfferPush {
        GomokuDrawOfferPush {
            room_id: roomId,
            from_player_id: fromPlayerId,
            from_nickname: fromNickname,
        }
    }

    /// 构建五子棋求和回应结果推送协议
    pub fn build_draw_result_push(
        &self,
        roomId: i64,
        accepted: bool,
        responderId: i64,
    ) -> GomokuDrawResultPush {
        GomokuDrawResultPush {
            room_id: roomId,
            accepted,
            responder_id: responderId,
        }
    }

    /// 构建房间新聊天消息广播推送协议
    pub fn build_chat_message_push(&self, chatMessage: ChatMessage) -> ChatMessagePush {
        ChatMessagePush {
            message: Some(chatMessage),
        }
    }

    /// 构建五子棋终局结算广播推送协议
    pub fn build_game_over_push(
        &self,
        roomId: i64,
        winnerColor: GomokuPieceColor,
        winnerPlayerId: i64,
        reason: GomokuGameOverReason,
        settleDetails: Vec<GomokuSettleDetail>,
    ) -> GomokuGameOverPush {
        // 1. 组装胜负归属、终局原因与双方结算明细为终局广播协议
        GomokuGameOverPush {
            room_id: roomId,
            winner_color: winnerColor as i32,
            winner_player_id: winnerPlayerId,
            reason: reason as i32,
            details: settleDetails,
        }
    }
}
