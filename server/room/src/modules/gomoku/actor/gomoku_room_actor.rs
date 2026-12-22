use crate::modules::gomoku::actor::{GomokuRoomActorId, GomokuRoomActorState};
use common::actor::ActorContext;

/// 纯内存五子棋对局房间 Actor 上下文类型别名
pub type GomokuRoomActor = ActorContext<GomokuRoomActorId, GomokuRoomActorState>;
