use crate::context::{NodeId, NodeInfo, NodeKind};
use once_cell::sync::OnceCell;

/// 当前进程节点全局上下文（单进程唯一初始化）
pub struct NodeContext;

#[derive(Clone, Debug)]
struct NodeIdentity {
    kind: NodeKind,
    node_id: NodeId,
    process_name: String,
    start_instant: i64,
}

static IDENTITY: OnceCell<NodeIdentity> = OnceCell::new();
static SELF_NODE_INFO: OnceCell<NodeInfo> = OnceCell::new();

impl NodeContext {
    pub fn init_identity(kind: NodeKind, node_id: NodeId) {
        let process_name = match kind {
            NodeKind::Portal | NodeKind::Center | NodeKind::Insight if node_id.id() == 1 => {
                kind.as_str().to_string()
            }
            _ => format!("{}{}", kind.as_str(), node_id.id()),
        };
        let start_instant = chrono::Utc::now().timestamp_millis();
        let _ = IDENTITY.set(NodeIdentity {
            kind,
            node_id,
            process_name,
            start_instant,
        });
    }

    pub fn init_node_info(info: NodeInfo) {
        let _ = SELF_NODE_INFO.set(info);
    }

    pub fn kind() -> NodeKind {
        IDENTITY.get().expect("NodeContext 尚未初始化身份").kind
    }

    pub fn node_id() -> NodeId {
        IDENTITY.get().expect("NodeContext 尚未初始化身份").node_id
    }

    pub fn process_name() -> &'static str {
        &IDENTITY
            .get()
            .expect("NodeContext 尚未初始化身份")
            .process_name
    }

    pub fn start_instant() -> i64 {
        IDENTITY
            .get()
            .expect("NodeContext 尚未初始化身份")
            .start_instant
    }

    pub fn self_node_info() -> &'static NodeInfo {
        SELF_NODE_INFO
            .get()
            .expect("NodeContext 尚未初始化 NodeInfo")
    }

    pub fn try_self_node_info() -> Option<&'static NodeInfo> {
        SELF_NODE_INFO.get()
    }
}
