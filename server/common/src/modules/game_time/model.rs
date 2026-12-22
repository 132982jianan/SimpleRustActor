use serde::{Deserialize, Serialize};

/// 单节点分布式时间同步结果
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NodeTimeSyncResult {
    pub node_kind: String,
    pub node_id: i32,
    pub applied: bool,
    pub current_offset_millis: i64,
    pub current_game_time_millis: i64,
    pub message: String,
}

/// 集群分布式时间调整总结果
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateGameTimeResponse {
    pub success: bool,
    pub message: String,
    pub system_time_millis: i64,
    pub game_time_millis: i64,
    pub offset_millis: i64,
    pub day_key: String,
    pub nodes: Vec<NodeTimeSyncResult>,
}
