use common::actor::ActorId;
use std::fmt;

/*
 功能：SessionActor 唯一标识数据模型（每个 WebSocket 连接对应一个 SessionActorId）。
 */
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct SessionActorId {
    pub session_id: i64,
}

impl SessionActorId {
    pub fn new(sessionId: i64) -> Self {
        Self {
            session_id: sessionId,
        }
    }
}

impl fmt::Display for SessionActorId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "SessionActor({})", self.session_id)
    }
}

impl ActorId for SessionActorId {
    fn actor_type_name() -> &'static str {
        "SessionActor"
    }
}
