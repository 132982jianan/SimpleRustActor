use crate::context::{NodeId, NodeInfo, NodeKind};
use crate::nacos::NacosClient;
use anyhow::Result;
use dashmap::DashMap;
use nacos_sdk::api::naming::{NamingChangeEvent, NamingEventListener, ServiceInstance};
use once_cell::sync::Lazy;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, RwLock};
use std::time::Duration;
use tracing::{info, warn};

pub type NodeChangeCallback = Arc<dyn Fn(NodeKind, &[NodeInfo]) + Send + Sync>;

/// 全集群节点发现、缓存快照与轮询选择器
pub struct NacosServiceDiscovery {
    nodes_by_kind: DashMap<NodeKind, Arc<Vec<NodeInfo>>>,
    rr_counters: DashMap<NodeKind, AtomicUsize>,
    callbacks: RwLock<Vec<NodeChangeCallback>>,
}

static GLOBAL_DISCOVERY: Lazy<Arc<NacosServiceDiscovery>> =
    Lazy::new(|| Arc::new(NacosServiceDiscovery::new()));

struct KindChangeListener {
    kind: NodeKind,
    discovery: Arc<NacosServiceDiscovery>,
}

impl NamingEventListener for KindChangeListener {
    fn event(&self, event: Arc<NamingChangeEvent>) {
        if let Some(instances) = &event.instances {
            self.discovery.apply_instances(self.kind, instances);
        }
    }
}

impl NacosServiceDiscovery {
    pub fn new() -> Self {
        Self {
            nodes_by_kind: DashMap::new(),
            rr_counters: DashMap::new(),
            callbacks: RwLock::new(Vec::new()),
        }
    }

    pub fn global() -> &'static Arc<Self> {
        &GLOBAL_DISCOVERY
    }

    pub async fn start(&self) -> Result<()> {
        let nacos = NacosClient::global();
        for &kind in NodeKind::all() {
            if let Ok(instances) = nacos.get_instances(kind).await {
                self.apply_instances(kind, &instances);
            }
            let listener = Arc::new(KindChangeListener {
                kind,
                discovery: Self::global().clone(),
            });
            if let Err(err) = nacos
                .naming()
                .subscribe(
                    kind.service_name().to_string(),
                    Some(nacos.group().to_string()),
                    vec![],
                    listener,
                )
                .await
            {
                warn!("订阅 Nacos 服务 {:?} 失败（将由定时刷新兜底）: {:?}", kind, err);
            }
        }

        // 周期性兜底刷新，确保跨容器网络抖动后迅速恢复节点视图
        let discovery = Self::global().clone();
        tokio::spawn(async move {
            let mut interval = tokio::time::interval(Duration::from_secs(5));
            loop {
                interval.tick().await;
                let Some(nacos) = NacosClient::try_global() else {
                    continue;
                };
                for &kind in NodeKind::all() {
                    if let Ok(instances) = nacos.get_instances(kind).await {
                        discovery.apply_instances(kind, &instances);
                    }
                }
            }
        });

        info!("NacosServiceDiscovery 已启动，已订阅全部 5 类节点");
        Ok(())
    }

    fn apply_instances(&self, kind: NodeKind, instances: &[ServiceInstance]) {
        let mut parsed: Vec<NodeInfo> = instances
            .iter()
            .filter(|i| i.healthy && i.enabled)
            .filter_map(|i| NodeInfo::from_nacos_metadata(&i.ip, i.port, &i.metadata))
            .collect();
        parsed.sort_by_key(|n| n.node_id.id());

        let changed = match self.nodes_by_kind.get(&kind) {
            Some(old) => old.as_ref().as_slice() != parsed.as_slice(),
            None => !parsed.is_empty(),
        };

        let snapshot = Arc::new(parsed);
        self.nodes_by_kind.insert(kind, snapshot.clone());

        if changed {
            info!(
                "集群节点视图更新 {:?}: count={} [{}]",
                kind,
                snapshot.len(),
                snapshot
                    .iter()
                    .map(|n| format!("{}({}:{})", n.process_name, n.private_ip, n.private_rpc_port))
                    .collect::<Vec<_>>()
                    .join(", ")
            );
            let cbs = self.callbacks.read().unwrap().clone();
            for cb in cbs {
                cb(kind, snapshot.as_slice());
            }
        }
    }

    pub fn subscribe(&self, callback: NodeChangeCallback) {
        self.callbacks.write().unwrap().push(callback);
    }

    pub fn get_nodes(&self, kind: NodeKind) -> Vec<NodeInfo> {
        self.nodes_by_kind
            .get(&kind)
            .map(|v| v.as_ref().clone())
            .unwrap_or_default()
    }

    pub fn get_node(&self, kind: NodeKind, node_id: NodeId) -> Option<NodeInfo> {
        self.nodes_by_kind
            .get(&kind)?
            .iter()
            .find(|n| n.node_id == node_id)
            .cloned()
    }

    pub fn get_all_nodes(&self) -> Vec<NodeInfo> {
        let mut all = Vec::new();
        for &kind in NodeKind::all() {
            all.extend(self.get_nodes(kind));
        }
        all
    }

    pub fn choose_single(&self, kind: NodeKind) -> Option<NodeInfo> {
        self.nodes_by_kind
            .get(&kind)
            .and_then(|v| v.first().cloned())
    }

    pub fn choose_round_robin(&self, kind: NodeKind) -> Option<NodeInfo> {
        let list = self.nodes_by_kind.get(&kind)?;
        if list.is_empty() {
            return None;
        }
        let counter = self
            .rr_counters
            .entry(kind)
            .or_insert_with(|| AtomicUsize::new(0));
        let idx = counter.fetch_add(1, Ordering::Relaxed) % list.len();
        Some(list[idx].clone())
    }
}

impl Default for NacosServiceDiscovery {
    fn default() -> Self {
        Self::new()
    }
}
