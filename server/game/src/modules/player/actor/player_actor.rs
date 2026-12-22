use crate::modules::player::actor::{PlayerActorId, PlayerActorState};
use common::actor::ActorContext;

/// 玩家主档与业务逻辑 Actor 上下文类型别名
pub type PlayerActor = ActorContext<PlayerActorId, PlayerActorState>;
