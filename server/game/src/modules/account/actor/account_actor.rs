use crate::modules::account::actor::{AccountActorId, AccountActorState};
use common::actor::ActorContext;

/// 账号登录占位与选服 Actor 上下文类型别名
pub type AccountActor = ActorContext<AccountActorId, AccountActorState>;
