use crate::context::{NodeId, NodeKind};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

/// 集群节点元数据（完全对齐 SimpleKtActor Nacos 元数据字段）
#[derive(Clone, Debug, Eq, PartialEq, Serialize, Deserialize)]
pub struct NodeInfo {
    pub kind: NodeKind,
    pub node_id: NodeId,
    pub private_ip: String,
    pub private_rpc_port: i32,
    pub public_ip: String,
    pub public_ws_port: i32,
    pub public_http_port: i32,
    pub port_offset: i32,
    pub start_instant: i64,
    pub process_name: String,
}

impl NodeInfo {
    pub fn rpc_addr(&self) -> String {
        format!("http://{}:{}", self.private_ip, self.private_rpc_port)
    }

    pub fn exposed_public_port(&self) -> i32 {
        let base = match self.kind {
            NodeKind::Game => self.public_ws_port,
            NodeKind::Portal | NodeKind::Insight => self.public_http_port,
            NodeKind::Center | NodeKind::Room => 0,
        };
        if base > 0 {
            base + self.port_offset
        } else {
            0
        }
    }

    pub fn to_nacos_metadata(&self) -> HashMap<String, String> {
        let mut map = HashMap::new();
        map.insert("kind".to_string(), self.kind.as_str().to_string());
        map.insert("node_id".to_string(), self.node_id.id().to_string());
        map.insert("private_ip".to_string(), self.private_ip.clone());
        map.insert(
            "private_rpc_port".to_string(),
            self.private_rpc_port.to_string(),
        );
        map.insert("public_ip".to_string(), self.public_ip.clone());
        map.insert("public_ws_port".to_string(), self.public_ws_port.to_string());
        map.insert(
            "public_http_port".to_string(),
            self.public_http_port.to_string(),
        );
        map.insert("port_offset".to_string(), self.port_offset.to_string());
        map.insert("start_instant".to_string(), self.start_instant.to_string());
        map.insert("process_name".to_string(), self.process_name.clone());
        map
    }

    pub fn from_nacos_metadata(
        ip: &str,
        port: i32,
        metadata: &HashMap<String, String>,
    ) -> Option<Self> {
        let kind = metadata.get("kind")?.parse::<NodeKind>().ok()?;
        let node_id = NodeId(metadata.get("node_id")?.parse::<i32>().ok()?);
        let private_ip = metadata
            .get("private_ip")
            .cloned()
            .unwrap_or_else(|| ip.to_string());
        let private_rpc_port = metadata
            .get("private_rpc_port")
            .and_then(|v| v.parse::<i32>().ok())
            .unwrap_or(port);
        let public_ip = metadata
            .get("public_ip")
            .cloned()
            .unwrap_or_else(|| private_ip.clone());
        let public_ws_port = metadata
            .get("public_ws_port")
            .and_then(|v| v.parse::<i32>().ok())
            .unwrap_or(0);
        let public_http_port = metadata
            .get("public_http_port")
            .and_then(|v| v.parse::<i32>().ok())
            .unwrap_or(0);
        let port_offset = metadata
            .get("port_offset")
            .and_then(|v| v.parse::<i32>().ok())
            .unwrap_or(0);
        let start_instant = metadata
            .get("start_instant")
            .and_then(|v| v.parse::<i64>().ok())
            .unwrap_or(0);
        let process_name = metadata
            .get("process_name")
            .cloned()
            .unwrap_or_else(|| format!("{}{}", kind.as_str(), node_id.id()));

        Some(Self {
            kind,
            node_id,
            private_ip,
            private_rpc_port,
            public_ip,
            public_ws_port,
            public_http_port,
            port_offset,
            start_instant,
            process_name,
        })
    }
}
