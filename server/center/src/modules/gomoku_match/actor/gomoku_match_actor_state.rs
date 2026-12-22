use common::proto::proto::PlayerBrief;
use std::collections::{HashSet, VecDeque};

#[derive(Clone, Debug)]
pub struct MatchQueueEntry {
    pub brief: PlayerBrief,
    pub game_node_id: i32,
}

/// 五子棋匹配队列单例 Actor 独占内存状态
#[derive(Default)]
pub struct GomokuMatchActorState {
    pub queue: VecDeque<MatchQueueEntry>,
    pub queued_player_ids: HashSet<i64>,
}
