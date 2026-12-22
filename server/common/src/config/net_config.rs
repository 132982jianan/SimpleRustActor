use crate::context::{NodeContext, NodeId, NodeInfo, NodeKind};
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NetConfig {
    pub private_ip_env: String,
    pub public_ip_env: String,
    pub port_offset_env: String,
    pub portal_http_base_port: i32,
    pub portal_rpc_base_port: i32,
    pub game_ws_base_port: i32,
    pub game_rpc_base_port: i32,
    pub center_rpc_base_port: i32,
    pub room_rpc_base_port: i32,
    pub insight_http_base_port: i32,
    pub insight_rpc_base_port: i32,
}

impl NetConfig {
    pub fn build_node_info(&self, kind: NodeKind, node_id: NodeId) -> NodeInfo {
        let idx = node_id.id() - 1;
        let private_ip = std::env::var(&self.private_ip_env)
            .ok()
            .filter(|s| !s.trim().is_empty())
            .unwrap_or_else(|| "127.0.0.1".to_string());
        let public_ip = std::env::var(&self.public_ip_env)
            .ok()
            .filter(|s| !s.trim().is_empty())
            .unwrap_or_else(|| private_ip.clone());
        let port_offset = std::env::var(&self.port_offset_env)
            .ok()
            .and_then(|s| s.trim().parse::<i32>().ok())
            .unwrap_or(0);

        let (private_rpc_port, public_ws_port, public_http_port) = match kind {
            NodeKind::Portal => (
                self.portal_rpc_base_port + idx,
                0,
                self.portal_http_base_port + idx,
            ),
            NodeKind::Game => (
                self.game_rpc_base_port + idx,
                self.game_ws_base_port + idx,
                0,
            ),
            NodeKind::Center => (self.center_rpc_base_port + idx, 0, 0),
            NodeKind::Room => (self.room_rpc_base_port + idx, 0, 0),
            NodeKind::Insight => (
                self.insight_rpc_base_port + idx,
                0,
                self.insight_http_base_port + idx,
            ),
        };

        NodeInfo {
            kind,
            node_id,
            private_ip,
            private_rpc_port,
            public_ip,
            public_ws_port,
            public_http_port,
            port_offset,
            start_instant: NodeContext::start_instant(),
            process_name: NodeContext::process_name().to_string(),
        }
    }
}
