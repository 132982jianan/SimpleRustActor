use common::actor::ActorId;
use std::fmt;

/*
 功能：全局唯一 GomokuMatchActor 标识。
 */
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct GomokuMatchActorId;

impl fmt::Display for GomokuMatchActorId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str("GomokuMatchActor")
    }
}

impl ActorId for GomokuMatchActorId {
    fn actor_type_name() -> &'static str {
        "GomokuMatchActor"
    }
}
