use crate::proto::proto::GomokuReplayAction;
use serde::{Deserialize, Serialize};

/// 五子棋棋谱单步动作记录内嵌文档
#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GomokuReplayActionDoc {
    pub kind: i32,
    pub color: i32,
    pub x: i32,
    pub y: i32,
}

impl GomokuReplayActionDoc {
    pub fn to_proto(&self) -> GomokuReplayAction {
        GomokuReplayAction {
            kind: self.kind,
            color: self.color,
            x: self.x,
            y: self.y,
        }
    }
}
