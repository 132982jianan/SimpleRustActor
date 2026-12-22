use serde::{Deserialize, Serialize};
use std::fmt;
use std::str::FromStr;

/// 集群节点类型枚举（五类节点拓扑）
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum NodeKind {
    Portal = 0,
    Game = 1,
    Center = 2,
    Room = 3,
    Insight = 4,
}

impl NodeKind {
    pub fn as_str(&self) -> &'static str {
        match self {
            NodeKind::Portal => "portal",
            NodeKind::Game => "game",
            NodeKind::Center => "center",
            NodeKind::Room => "room",
            NodeKind::Insight => "insight",
        }
    }

    pub fn service_name(&self) -> &'static str {
        match self {
            NodeKind::Portal => "simple-rust-actor-portal",
            NodeKind::Game => "simple-rust-actor-game",
            NodeKind::Center => "simple-rust-actor-center",
            NodeKind::Room => "simple-rust-actor-room",
            NodeKind::Insight => "simple-rust-actor-insight",
        }
    }

    pub fn all() -> &'static [NodeKind] {
        &[
            NodeKind::Portal,
            NodeKind::Game,
            NodeKind::Center,
            NodeKind::Room,
            NodeKind::Insight,
        ]
    }

    pub fn ordinal(&self) -> i32 {
        *self as i32
    }
}

impl fmt::Display for NodeKind {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str(self.as_str())
    }
}

impl FromStr for NodeKind {
    type Err = String;

    fn from_str(rawKind: &str) -> Result<Self, Self::Err> {
        match rawKind.trim().to_ascii_lowercase().as_str() {
            "portal" => Ok(NodeKind::Portal),
            "game" => Ok(NodeKind::Game),
            "center" => Ok(NodeKind::Center),
            "room" => Ok(NodeKind::Room),
            "insight" => Ok(NodeKind::Insight),
            unsupportedKind => Err(format!("不支持的节点类型: {unsupportedKind}")),
        }
    }
}
