use serde::{Deserialize, Serialize};

/// Portal 返回给客户端直连的 Game 公网地址（集群未就绪时省略两个字段）
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GameAddressResponse {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ip: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub port: Option<i32>,
}

/// Portal 集群就绪健康检查响应
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HealthResponse {
    pub status: String,
    pub game_count: usize,
    pub center_count: usize,
    pub room_count: usize,
}
