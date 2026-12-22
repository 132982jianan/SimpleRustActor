use common::actor::ActorId;
use std::fmt;

/*
 功能：AccountActor 唯一标识数据模型。
 */
#[derive(Clone, Debug, Eq, PartialEq, Hash)]
pub struct AccountActorId {
    pub account_id: String,
}

impl AccountActorId {
    pub fn new(accountId: String) -> Self {
        Self {
            account_id: accountId,
        }
    }
}

impl fmt::Display for AccountActorId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "AccountActor({})", self.account_id)
    }
}

impl ActorId for AccountActorId {
    fn actor_type_name() -> &'static str {
        "AccountActor"
    }
}
