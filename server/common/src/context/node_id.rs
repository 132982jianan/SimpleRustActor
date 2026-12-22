use serde::{Deserialize, Serialize};
use std::fmt;

/// 同类节点实例编号（从 1 开始递增）
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash, Ord, PartialOrd, Serialize, Deserialize)]
pub struct NodeId(pub i32);

impl NodeId {
    pub fn new(id: i32) -> Self {
        assert!(id >= 1, "NodeId 必须 >= 1，收到: {id}");
        Self(id)
    }

    pub fn id(&self) -> i32 {
        self.0
    }
}

impl fmt::Display for NodeId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "{}", self.0)
    }
}
