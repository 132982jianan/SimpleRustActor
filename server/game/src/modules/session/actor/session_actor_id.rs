use common::actor::ActorId;
use std::fmt;

/// 客户端连接会话 Actor 标识（session_id）
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct SessionActorId(pub i64);

impl fmt::Display for SessionActorId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "{}", self.0)
    }
}

impl ActorId for SessionActorId {
    fn actor_type_name() -> &'static str {
        "SessionActor"
    }
}
