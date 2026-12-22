use common::actor::ActorId;
use std::fmt;

/// 玩家 Actor 标识（player_id）
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct PlayerActorId(pub i64);

impl fmt::Display for PlayerActorId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "{}", self.0)
    }
}

impl ActorId for PlayerActorId {
    fn actor_type_name() -> &'static str {
        "PlayerActor"
    }
}
