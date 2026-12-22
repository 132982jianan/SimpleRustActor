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
    pub fn build_node_info(&self, nodeKind: NodeKind, nodeId: NodeId) -> NodeInfo {
        let portIncrement = nodeId.id() - 1;
        let privateIp = std::env::var(&self.private_ip_env)
            .ok()
            .filter(|value| !value.trim().is_empty())
            .unwrap_or_else(|| "127.0.0.1".to_string());
        let publicIp = std::env::var(&self.public_ip_env)
            .ok()
            .filter(|value| !value.trim().is_empty())
            .unwrap_or_else(|| privateIp.clone());
        let portOffset = std::env::var(&self.port_offset_env)
            .ok()
            .and_then(|value| value.trim().parse::<i32>().ok())
            .unwrap_or(0);

        let (privateRpcPort, publicWsPort, publicHttpPort) = match nodeKind {
            NodeKind::Portal => (
                self.portal_rpc_base_port + portIncrement,
                0,
                self.portal_http_base_port + portIncrement,
            ),
            NodeKind::Game => (
                self.game_rpc_base_port + portIncrement,
                self.game_ws_base_port + portIncrement,
                0,
            ),
            NodeKind::Center => (self.center_rpc_base_port + portIncrement, 0, 0),
            NodeKind::Room => (self.room_rpc_base_port + portIncrement, 0, 0),
            NodeKind::Insight => (
                self.insight_rpc_base_port + portIncrement,
                0,
                self.insight_http_base_port + portIncrement,
            ),
        };

        NodeInfo {
            kind: nodeKind,
            node_id: nodeId,
            private_ip: privateIp,
            private_rpc_port: privateRpcPort,
            public_ip: publicIp,
            public_ws_port: publicWsPort,
            public_http_port: publicHttpPort,
            port_offset: portOffset,
            start_instant: NodeContext::start_instant(),
            process_name: NodeContext::process_name().to_string(),
        }
    }
}
