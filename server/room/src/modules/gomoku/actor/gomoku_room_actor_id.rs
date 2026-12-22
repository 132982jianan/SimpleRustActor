use common::actor::ActorId;
use std::fmt;

/*
 功能：GomokuRoomActor 唯一标识数据模型。
 */
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct GomokuRoomActorId {
    pub room_id: i64,
}

impl GomokuRoomActorId {
    pub fn new(roomId: i64) -> Self {
        Self { room_id: roomId }
    }
}

impl fmt::Display for GomokuRoomActorId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "GomokuRoomActor({})", self.room_id)
    }
}

impl ActorId for GomokuRoomActorId {
    fn actor_type_name() -> &'static str {
        "GomokuRoomActor"
    }
}
