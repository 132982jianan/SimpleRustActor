/// 玩家登录成功事件（在 PlayerActor 邮箱内按序触发）
#[derive(Clone, Debug)]
pub struct PlayerLoginEvent {
    pub player_id: i64,
    pub session_id: i64,
}

/// 玩家登录同步各业务模块数据事件（同步商城货架等）
#[derive(Clone, Debug)]
pub struct PlayerSyncModuleDataEvent {
    pub player_id: i64,
    pub session_id: i64,
    pub day_key: String,
    pub shop_daily_purchased: std::collections::HashMap<String, std::collections::HashMap<String, i32>>,
}

/// 玩家模块数据同步完成后置事件
#[derive(Clone, Debug)]
pub struct PlayerLoginAfterSyncEvent {
    pub player_id: i64,
    pub session_id: i64,
}
