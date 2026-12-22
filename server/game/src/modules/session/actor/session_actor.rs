use crate::modules::session::actor::{SessionActorId, SessionActorState};
use common::actor::ActorContext;

/// 客户端连接会话 Actor 上下文类型别名
pub type SessionActor = ActorContext<SessionActorId, SessionActorState>;
