use common::actor::ActorId;
use std::fmt;

/*
 功能：PlayerActor 唯一标识数据模型。
 */
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct PlayerActorId {
    pub player_id: i64,
}

impl PlayerActorId {
    pub fn new(playerId: i64) -> Self {
        Self {
            player_id: playerId,
        }
    }
}

impl fmt::Display for PlayerActorId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "PlayerActor({})", self.player_id)
    }
}

impl ActorId for PlayerActorId {
    fn actor_type_name() -> &'static str {
        "PlayerActor"
    }
}
