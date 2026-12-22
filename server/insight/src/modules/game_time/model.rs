use serde::{Deserialize, Serialize};

/// Insight 查询当前逻辑时钟响应
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GameTimeResponse {
    pub system_time_millis: i64,
    pub game_time_millis: i64,
    pub offset_millis: i64,
    pub day_key: String,
    pub timezone: String,
}

/// Insight 调整逻辑时钟请求（operation: SET | ADD_HOURS | NEXT_DAY | NEXT_WEEK | RESET）
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateGameTimeRequest {
    pub operation: String,
    pub target_time_millis: Option<i64>,
    pub delta_hours: Option<i64>,
}
