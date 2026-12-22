use common::actor::ActorId;
use std::fmt;

/// 五子棋房间路由管理单例 Actor 标识
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct GomokuRoomMgrActorId;

impl fmt::Display for GomokuRoomMgrActorId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str("singleton")
    }
}

impl ActorId for GomokuRoomMgrActorId {
    fn actor_type_name() -> &'static str {
        "GomokuRoomMgrActor"
    }
}
