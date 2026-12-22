use serde::{Deserialize, Serialize};

/// Insight 展示的单个集群节点实时巡检状态
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ClusterNodeStatusResponse {
    pub node_kind: String,
    pub node_id: i32,
    pub process_name: String,
    pub private_ip: String,
    pub private_rpc_port: i32,
    pub public_ip: String,
    pub public_port: i32,
    pub reachable: bool,
    pub start_instant: i64,
    pub system_time_millis: i64,
    pub game_time_millis: i64,
    pub offset_millis: i64,
    pub used_memory_mb: i64,
    pub max_memory_mb: i64,
    pub available_processors: i32,
    pub error: String,
}

/// 单节点配置热重载结果
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NodeConfigReloadResponse {
    pub node_kind: String,
    pub node_id: i32,
    pub ok: bool,
    pub message: String,
}
