use common::actor::ActorId;
use std::fmt;

/// 账号 Actor 标识（account_id）
#[derive(Clone, Debug, Eq, PartialEq, Hash)]
pub struct AccountActorId(pub String);

impl fmt::Display for AccountActorId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str(&self.0)
    }
}

impl ActorId for AccountActorId {
    fn actor_type_name() -> &'static str {
        "AccountActor"
    }
}
