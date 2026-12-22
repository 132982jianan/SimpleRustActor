use serde::{Deserialize, Serialize};
use std::str::FromStr;

/// Insight 逻辑时钟操作类型枚举
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum GameTimeOperation {
    Reset,
    AddHours,
    NextDay,
    NextWeek,
    Set,
}

impl GameTimeOperation {
    pub fn as_str(&self) -> &'static str {
        match self {
            GameTimeOperation::Reset => "RESET",
            GameTimeOperation::AddHours => "ADD_HOURS",
            GameTimeOperation::NextDay => "NEXT_DAY",
            GameTimeOperation::NextWeek => "NEXT_WEEK",
            GameTimeOperation::Set => "SET",
        }
    }
}

impl FromStr for GameTimeOperation {
    type Err = String;

    fn from_str(rawOperation: &str) -> Result<Self, Self::Err> {
        let normalizedOperation = rawOperation.trim().to_ascii_uppercase();
        match normalizedOperation.as_str() {
            "RESET" => Ok(GameTimeOperation::Reset),
            "ADD_HOURS" => Ok(GameTimeOperation::AddHours),
            "NEXT_DAY" => Ok(GameTimeOperation::NextDay),
            "NEXT_WEEK" => Ok(GameTimeOperation::NextWeek),
            "SET" => Ok(GameTimeOperation::Set),
            _ => Err(format!("不支持的调时操作: {normalizedOperation}")),
        }
    }
}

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
