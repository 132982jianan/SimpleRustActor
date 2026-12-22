use std::collections::HashMap;

#[derive(Clone, Copy, Debug)]
pub struct RoomRoute {
    pub room_id: i64,
    pub room_node_id: i32,
}

/// 五子棋房间路由单例 Actor 独占内存状态
#[derive(Default)]
pub struct GomokuRoomMgrActorState {
    pub player_to_room: HashMap<i64, RoomRoute>,
    pub room_to_players: HashMap<i64, Vec<i64>>,
}
