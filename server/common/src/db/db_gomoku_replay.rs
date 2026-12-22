use crate::db::model::GomokuReplayActionDoc;
use crate::mongo::DbDocument;
use crate::proto::proto::{GomokuPieceColor, GomokuReplaySeat, GomokuReplaySummary};
use bson::DateTime as BsonDateTime;
use serde::{Deserialize, Serialize};

/// 72 逻辑小时五子棋终局棋谱回放集合文档（黑白双方共用一份）
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DbGomokuReplay {
    #[serde(rename = "_id")]
    pub replay_id: i64,
    pub board_size: i32,
    pub black_player_id: i64,
    pub black_nickname: String,
    pub white_player_id: i64,
    pub white_nickname: String,
    pub winner_color: i32,
    pub reason: i32,
    pub move_count: i32,
    pub ended_at: BsonDateTime,
    pub expire_at: BsonDateTime,
    #[serde(default)]
    pub actions: Vec<GomokuReplayActionDoc>,
}

impl DbGomokuReplay {
    pub const FIELD_BLACK_PLAYER_ID: &'static str = "blackPlayerId";
    pub const FIELD_WHITE_PLAYER_ID: &'static str = "whitePlayerId";
    pub const FIELD_ENDED_AT: &'static str = "endedAt";
    pub const FIELD_EXPIRE_AT: &'static str = "expireAt";

    pub fn involves_player(&self, playerId: i64) -> bool {
        self.black_player_id == playerId || self.white_player_id == playerId
    }

    pub fn to_summary(&self) -> GomokuReplaySummary {
        GomokuReplaySummary {
            replay_id: self.replay_id,
            ended_at: self.ended_at.timestamp_millis(),
            expires_at: self.expire_at.timestamp_millis(),
            players: vec![
                GomokuReplaySeat {
                    player_id: self.black_player_id,
                    nickname: self.black_nickname.clone(),
                    color: GomokuPieceColor::GomokuPieceBlack as i32,
                },
                GomokuReplaySeat {
                    player_id: self.white_player_id,
                    nickname: self.white_nickname.clone(),
                    color: GomokuPieceColor::GomokuPieceWhite as i32,
                },
            ],
            winner: self.winner_color,
            reason: self.reason,
            move_count: self.move_count,
            board_size: self.board_size,
        }
    }
}

impl DbDocument for DbGomokuReplay {
    type Id = i64;

    fn collection_name() -> &'static str {
        "GomokuReplay"
    }

    fn id(&self) -> Self::Id {
        self.replay_id
    }
}
