use common::actor::ActorId;
use std::fmt;

/*
 功能：全局唯一 GomokuRoomMgrActor 标识。
 */
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct GomokuRoomMgrActorId;

impl fmt::Display for GomokuRoomMgrActorId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str("GomokuRoomMgrActor")
    }
}

impl ActorId for GomokuRoomMgrActorId {
    fn actor_type_name() -> &'static str {
        "GomokuRoomMgrActor"
    }
}
