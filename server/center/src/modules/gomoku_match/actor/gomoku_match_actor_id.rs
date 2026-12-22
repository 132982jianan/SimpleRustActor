use common::actor::ActorId;
use std::fmt;

/// 五子棋匹配队列单例 Actor 标识
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct GomokuMatchActorId;

impl fmt::Display for GomokuMatchActorId {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("singleton")
    }
}

impl ActorId for GomokuMatchActorId {
    fn actor_type_name() -> &'static str {
        "GomokuMatchActor"
    }
}
