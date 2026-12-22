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
    const META_KIND: &'static str = "kind";
    const META_NODE_ID: &'static str = "node_id";
    const META_PRIVATE_IP: &'static str = "private_ip";
    const META_PRIVATE_RPC_PORT: &'static str = "private_rpc_port";
    const META_PUBLIC_IP: &'static str = "public_ip";
    const META_PUBLIC_WS_PORT: &'static str = "public_ws_port";
    const META_PUBLIC_HTTP_PORT: &'static str = "public_http_port";
    const META_PORT_OFFSET: &'static str = "port_offset";
    const META_START_INSTANT: &'static str = "start_instant";
    const META_PROCESS_NAME: &'static str = "process_name";

    pub fn rpc_addr(&self) -> String {
        format!("http://{}:{}", self.private_ip, self.private_rpc_port)
    }

    pub fn exposed_public_port(&self) -> i32 {
        let basePort = match self.kind {
            NodeKind::Game => self.public_ws_port,
            NodeKind::Portal | NodeKind::Insight => self.public_http_port,
            NodeKind::Center | NodeKind::Room => 0,
        };
        if basePort > 0 {
            basePort + self.port_offset
        } else {
            0
        }
    }

    pub fn to_nacos_metadata(&self) -> HashMap<String, String> {
        let mut metadataMap = HashMap::new();
        metadataMap.insert(
            Self::META_KIND.to_string(),
            self.kind.as_str().to_string(),
        );
        metadataMap.insert(
            Self::META_NODE_ID.to_string(),
            self.node_id.id().to_string(),
        );
        metadataMap.insert(Self::META_PRIVATE_IP.to_string(), self.private_ip.clone());
        metadataMap.insert(
            Self::META_PRIVATE_RPC_PORT.to_string(),
            self.private_rpc_port.to_string(),
        );
        metadataMap.insert(Self::META_PUBLIC_IP.to_string(), self.public_ip.clone());
        metadataMap.insert(
            Self::META_PUBLIC_WS_PORT.to_string(),
            self.public_ws_port.to_string(),
        );
        metadataMap.insert(
            Self::META_PUBLIC_HTTP_PORT.to_string(),
            self.public_http_port.to_string(),
        );
        metadataMap.insert(
            Self::META_PORT_OFFSET.to_string(),
            self.port_offset.to_string(),
        );
        metadataMap.insert(
            Self::META_START_INSTANT.to_string(),
            self.start_instant.to_string(),
        );
        metadataMap.insert(
            Self::META_PROCESS_NAME.to_string(),
            self.process_name.clone(),
        );
        metadataMap
    }

    pub fn from_nacos_metadata(
        instanceIp: &str,
        instancePort: i32,
        metadataMap: &HashMap<String, String>,
    ) -> Option<Self> {
        let nodeKind = metadataMap.get(Self::META_KIND)?.parse::<NodeKind>().ok()?;
        let nodeId = NodeId(metadataMap.get(Self::META_NODE_ID)?.parse::<i32>().ok()?);
        let privateIp = metadataMap
            .get(Self::META_PRIVATE_IP)
            .cloned()
            .unwrap_or_else(|| instanceIp.to_string());
        let privateRpcPort = metadataMap
            .get(Self::META_PRIVATE_RPC_PORT)
            .and_then(|portText| portText.parse::<i32>().ok())
            .unwrap_or(instancePort);
        let publicIp = metadataMap
            .get(Self::META_PUBLIC_IP)
            .cloned()
            .unwrap_or_else(|| privateIp.clone());
        let publicWsPort = metadataMap
            .get(Self::META_PUBLIC_WS_PORT)
            .and_then(|portText| portText.parse::<i32>().ok())
            .unwrap_or(0);
        let publicHttpPort = metadataMap
            .get(Self::META_PUBLIC_HTTP_PORT)
            .and_then(|portText| portText.parse::<i32>().ok())
            .unwrap_or(0);
        let portOffset = metadataMap
            .get(Self::META_PORT_OFFSET)
            .and_then(|offsetText| offsetText.parse::<i32>().ok())
            .unwrap_or(0);
        let startInstant = metadataMap
            .get(Self::META_START_INSTANT)
            .and_then(|instantText| instantText.parse::<i64>().ok())
            .unwrap_or(0);
        let processName = metadataMap
            .get(Self::META_PROCESS_NAME)
            .cloned()
            .unwrap_or_else(|| format!("{}{}", nodeKind.as_str(), nodeId.id()));

        Some(Self {
            kind: nodeKind,
            node_id: nodeId,
            private_ip: privateIp,
            private_rpc_port: privateRpcPort,
            public_ip: publicIp,
            public_ws_port: publicWsPort,
            public_http_port: publicHttpPort,
            port_offset: portOffset,
            start_instant: startInstant,
            process_name: processName,
        })
    }
}
