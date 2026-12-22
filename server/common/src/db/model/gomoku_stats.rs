use crate::proto::proto::GomokuStatsBrief;
use serde::{Deserialize, Serialize};

/// 玩家五子棋战绩内嵌文档
#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GomokuStats {
    #[serde(default)]
    pub wins: i32,
    #[serde(default)]
    pub losses: i32,
    #[serde(default)]
    pub draws: i32,
}

impl GomokuStats {
    pub fn to_proto(&self) -> GomokuStatsBrief {
        GomokuStatsBrief {
            wins: self.wins,
            losses: self.losses,
            draws: self.draws,
        }
    }
}
