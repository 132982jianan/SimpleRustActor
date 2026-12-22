use crate::modules::gomoku_room_mgr::actor::{GomokuRoomMgrActorId, GomokuRoomMgrActorState};
use common::actor::ActorContext;

/// 五子棋房间路由管理单例 Actor 上下文类型别名
pub type GomokuRoomMgrActor = ActorContext<GomokuRoomMgrActorId, GomokuRoomMgrActorState>;
