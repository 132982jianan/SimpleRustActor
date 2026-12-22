use crate::modules::gomoku::model::GomokuBoard;
use common::db::model::GomokuReplayActionDoc;
use common::proto::proto::{
    ChatMessage, GomokuMoveRecord, GomokuPieceColor, GomokuRoomPlayerInfo, GomokuRoomSnapshotPush,
    PlayerBrief,
};
use std::collections::VecDeque;

#[derive(Clone, Debug)]
pub struct RoomSeat {
    pub brief: PlayerBrief,
    pub game_node_id: i32,
    pub color: GomokuPieceColor,
    pub online: bool,
}

/// 纯内存五子棋房间独占状态（不持久化房间中间态，终局仅归档 DbGomokuReplay）
pub struct GomokuRoomActorState {
    pub room_id: i64,
    pub replay_id: i64,
    pub board: GomokuBoard,
    pub seats: Vec<RoomSeat>,
    pub current_turn: GomokuPieceColor,
    pub last_move: Option<GomokuMoveRecord>,
    pub finished: bool,
    pub pending_draw_offer_by: i64,
    pub recent_chats: VecDeque<ChatMessage>,
    pub replay_actions: Vec<GomokuReplayActionDoc>,
}

impl GomokuRoomActorState {
    pub fn find_seat(&self, playerId: i64) -> Option<&RoomSeat> {
        self.seats
            .iter()
            .find(|roomSeat| roomSeat.brief.player_id == playerId)
    }

    pub fn find_seat_mut(&mut self, playerId: i64) -> Option<&mut RoomSeat> {
        self.seats
            .iter_mut()
            .find(|roomSeat| roomSeat.brief.player_id == playerId)
    }

    pub fn find_opponent(&self, playerId: i64) -> Option<&RoomSeat> {
        self.seats
            .iter()
            .find(|roomSeat| roomSeat.brief.player_id != playerId)
    }

    pub fn build_snapshot(&self) -> GomokuRoomSnapshotPush {
        GomokuRoomSnapshotPush {
            room_id: self.room_id,
            players: self
                .seats
                .iter()
                .map(|roomSeat| GomokuRoomPlayerInfo {
                    brief: Some(roomSeat.brief.clone()),
                    color: roomSeat.color as i32,
                    online: roomSeat.online,
                })
                .collect(),
            board: self.board.cells().to_vec(),
            current_turn: self.current_turn as i32,
            last_move: self.last_move.clone(),
            total_steps: self.board.total_steps(),
            finished: self.finished,
            pending_draw_offer_by: self.pending_draw_offer_by,
            recent_chats: self.recent_chats.iter().cloned().collect(),
        }
    }
}
