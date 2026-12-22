use crate::context::{NodeId, NodeInfo, NodeKind};
use crate::nacos::NacosServiceDiscovery;
use dashmap::DashMap;
use once_cell::sync::Lazy;
use std::time::Duration;
use tonic::transport::{Channel, Endpoint};
use tracing::warn;

struct CachedChannel {
    addr: String,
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

    pub fn get_channel_for_node(&self, info: &NodeInfo) -> Option<Channel> {
        let key = (info.kind, info.node_id);
        let addr = info.rpc_addr();
        if let Some(cached) = self.channels.get(&key) {
            if cached.addr == addr && cached.start_instant == info.start_instant {
                return Some(cached.channel.clone());
            }
        }

        let endpoint = match Endpoint::from_shared(addr.clone()) {
            Ok(ep) => ep
                .connect_timeout(Duration::from_secs(3))
                .timeout(Duration::from_secs(10))
                .http2_keep_alive_interval(Duration::from_secs(30))
                .keep_alive_timeout(Duration::from_secs(10))
                .keep_alive_while_idle(true),
            Err(err) => {
                warn!("构造 gRPC Endpoint 失败 ({}): {:?}", addr, err);
                return None;
            }
        };

        let channel = endpoint.connect_lazy();
        self.channels.insert(
            key,
            CachedChannel {
                addr,
                start_instant: info.start_instant,
                channel: channel.clone(),
            },
        );
        Some(channel)
    }

    pub fn get_channel(&self, kind: NodeKind, node_id: NodeId) -> Option<Channel> {
        let info = NacosServiceDiscovery::global().get_node(kind, node_id)?;
        self.get_channel_for_node(&info)
    }

    pub fn get_single_channel(&self, kind: NodeKind) -> Option<Channel> {
        let info = NacosServiceDiscovery::global().choose_single(kind)?;
        self.get_channel_for_node(&info)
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
