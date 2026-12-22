use crate::modules::gomoku_match::actor::{GomokuMatchActorId, GomokuMatchActorState};
use common::actor::ActorContext;

/// 五子棋 FIFO 双人匹配单例 Actor 上下文类型别名
pub type GomokuMatchActor = ActorContext<GomokuMatchActorId, GomokuMatchActorState>;
