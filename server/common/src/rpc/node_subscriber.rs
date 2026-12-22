use crate::context::{NodeId, NodeInfo, NodeKind};
use crate::nacos::NacosServiceDiscovery;
use dashmap::DashMap;
use once_cell::sync::Lazy;
use std::time::Duration;
use tonic::transport::{Channel, Endpoint};
use tracing::warn;

struct CachedChannel {
    address: String,
    start_instant: i64,
    channel: Channel,
}

/// 跨进程 gRPC Channel 连接池（start_instant 或地址变化时自动懒重建通道）
pub struct NodeSubscriber {
    channels: DashMap<(NodeKind, NodeId), CachedChannel>,
}

static GLOBAL_SUBSCRIBER: Lazy<NodeSubscriber> = Lazy::new(NodeSubscriber::new);

impl NodeSubscriber {
    pub fn new() -> Self {
        Self {
            channels: DashMap::new(),
        }
    }

    pub fn global() -> &'static Self {
        &GLOBAL_SUBSCRIBER
    }

    pub fn get_channel_for_node(&self, nodeInfo: &NodeInfo) -> Option<Channel> {
        let nodeKey = (nodeInfo.kind, nodeInfo.node_id);
        let rpcAddress = nodeInfo.rpc_addr();
        if let Some(cachedChannel) = self.channels.get(&nodeKey) {
            if cachedChannel.address == rpcAddress
                && cachedChannel.start_instant == nodeInfo.start_instant
            {
                return Some(cachedChannel.channel.clone());
            }
        }

        let grpcEndpoint = match Endpoint::from_shared(rpcAddress.clone()) {
            Ok(endpoint) => endpoint
                .connect_timeout(Duration::from_secs(3))
                .timeout(Duration::from_secs(10))
                .http2_keep_alive_interval(Duration::from_secs(30))
                .keep_alive_timeout(Duration::from_secs(10))
                .keep_alive_while_idle(true),
            Err(parseError) => {
                warn!("构造 gRPC Endpoint 失败 ({}): {:?}", rpcAddress, parseError);
                return None;
            }
        };

        let _grpcGuard = crate::rpc::grpc_runtime_handle().enter();
        let grpcChannel = grpcEndpoint.connect_lazy();
        self.channels.insert(
            nodeKey,
            CachedChannel {
                address: rpcAddress,
                start_instant: nodeInfo.start_instant,
                channel: grpcChannel.clone(),
            },
        );
        Some(grpcChannel)
    }

    pub fn get_channel(&self, nodeKind: NodeKind, nodeId: NodeId) -> Option<Channel> {
        let nodeInfo = NacosServiceDiscovery::global().get_node(nodeKind, nodeId)?;
        self.get_channel_for_node(&nodeInfo)
    }

    pub fn get_single_channel(&self, nodeKind: NodeKind) -> Option<Channel> {
        let nodeInfo = NacosServiceDiscovery::global().choose_single(nodeKind)?;
        self.get_channel_for_node(&nodeInfo)
    }

    pub fn clear_all(&self) {
        self.channels.clear();
    }
}

impl Default for NodeSubscriber {
    fn default() -> Self {
        Self::new()
    }
}
