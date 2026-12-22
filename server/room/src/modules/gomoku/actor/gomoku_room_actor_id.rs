use common::actor::ActorId;
use std::fmt;

/// 五子棋房间 Actor 标识（room_id）
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct GomokuRoomActorId(pub i64);

impl fmt::Display for GomokuRoomActorId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "{}", self.0)
    }
}

impl ActorId for GomokuRoomActorId {
    fn actor_type_name() -> &'static str {
        "GomokuRoomActor"
    }
}
