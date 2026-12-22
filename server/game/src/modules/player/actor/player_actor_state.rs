use common::db::DbPlayer;

/// 玩家 Actor 独占内存状态（纯数据载体，单任务串行访问，零锁）
#[derive(Clone, Debug)]
pub struct PlayerActorState {
    pub session_id: i64,
    pub player: DbPlayer,
    pub dirty: bool,
    pub matching: bool,
    pub room_id: i64,
    pub room_node_id: i32,
}

impl PlayerActorState {
    pub fn mark_dirty(&mut self) {
        self.dirty = true;
    }
}
