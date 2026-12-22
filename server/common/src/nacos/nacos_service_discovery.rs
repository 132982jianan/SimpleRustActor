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
    round_robin_counters: DashMap<NodeKind, AtomicUsize>,
    callbacks: RwLock<Vec<NodeChangeCallback>>,
}

static GLOBAL_DISCOVERY: Lazy<Arc<NacosServiceDiscovery>> =
    Lazy::new(|| Arc::new(NacosServiceDiscovery::new()));

struct KindChangeListener {
    kind: NodeKind,
    discovery: Arc<NacosServiceDiscovery>,
}

impl NamingEventListener for KindChangeListener {
    fn event(&self, changeEvent: Arc<NamingChangeEvent>) {
        if let Some(serviceInstances) = &changeEvent.instances {
            self.discovery.apply_instances(self.kind, serviceInstances);
        }
    }
}

impl NacosServiceDiscovery {
    pub fn new() -> Self {
        Self {
            nodes_by_kind: DashMap::new(),
            round_robin_counters: DashMap::new(),
            callbacks: RwLock::new(Vec::new()),
        }
    }

    /// 获取全局单例 Nacos 服务发现实例
    pub fn global() -> &'static Arc<Self> {
        &GLOBAL_DISCOVERY
    }

    /// 初始化拉取并订阅全集群 5 类节点服务实例，同时启动周期性兜底刷新任务
    pub async fn start(&self) -> Result<()> {
        // 1. 遍历全部节点类型，初始拉取实例快照并注册 Nacos 变更订阅
        let nacosClient = NacosClient::global();
        for &nodeKind in NodeKind::all() {
            if let Ok(serviceInstances) = nacosClient.get_instances(nodeKind).await {
                self.apply_instances(nodeKind, &serviceInstances);
            }
            let changeListener = Arc::new(KindChangeListener {
                kind: nodeKind,
                discovery: Self::global().clone(),
            });
            if let Err(subscribeError) = nacosClient
                .naming()
                .subscribe(
                    nodeKind.service_name().to_string(),
                    Some(nacosClient.group().to_string()),
                    vec![],
                    changeListener,
                )
                .await
            {
                warn!(
                    "订阅 Nacos 服务 {:?} 失败（将由定时刷新兜底）: {:?}",
                    nodeKind, subscribeError
                );
            }
        }

        // 2. 启动 5 秒周期性兜底刷新协程，确保跨容器网络抖动后迅速恢复节点视图
        let serviceDiscovery = Self::global().clone();
        tokio::spawn(async move {
            let mut refreshInterval = tokio::time::interval(Duration::from_secs(5));
            loop {
                refreshInterval.tick().await;
                let Some(nacosClient) = NacosClient::try_global() else {
                    continue;
                };
                for &nodeKind in NodeKind::all() {
                    if let Ok(serviceInstances) = nacosClient.get_instances(nodeKind).await {
                        serviceDiscovery.apply_instances(nodeKind, &serviceInstances);
                    }
                }
            }
        });

        info!("NacosServiceDiscovery 已启动，已订阅全部 5 类节点");
        Ok(())
    }

    fn apply_instances(&self, nodeKind: NodeKind, serviceInstances: &[ServiceInstance]) {
        // 1. 过滤健康且启用的服务实例，解析为 NodeInfo 并按节点 ID 排序
        let mut parsedNodes: Vec<NodeInfo> = serviceInstances
            .iter()
            .filter(|serviceInstance| serviceInstance.healthy && serviceInstance.enabled)
            .filter_map(|serviceInstance| {
                NodeInfo::from_nacos_metadata(
                    &serviceInstance.ip,
                    serviceInstance.port,
                    &serviceInstance.metadata,
                )
            })
            .collect();
        parsedNodes.sort_by_key(|nodeInfo| nodeInfo.node_id.id());

        // 2. 对比旧快照并更新本地缓存映射
        let hasChanged = match self.nodes_by_kind.get(&nodeKind) {
            Some(previousNodes) => previousNodes.as_ref().as_slice() != parsedNodes.as_slice(),
            None => !parsedNodes.is_empty(),
        };

        let nodeSnapshot = Arc::new(parsedNodes);
        self.nodes_by_kind.insert(nodeKind, nodeSnapshot.clone());

        // 3. 节点列表发生变化时输出视图日志并触发全部订阅回调
        if hasChanged {
            info!(
                "集群节点视图更新 {:?}: count={} [{}]",
                nodeKind,
                nodeSnapshot.len(),
                nodeSnapshot
                    .iter()
                    .map(|nodeInfo| format!(
                        "{}({}:{})",
                        nodeInfo.process_name, nodeInfo.private_ip, nodeInfo.private_rpc_port
                    ))
                    .collect::<Vec<_>>()
                    .join(", ")
            );
            let callbackSnapshot = self.callbacks.read().unwrap().clone();
            for changeCallback in callbackSnapshot {
                changeCallback(nodeKind, nodeSnapshot.as_slice());
            }
        }
    }

    /// 注册集群节点列表变更回调函数
    pub fn subscribe(&self, changeCallback: NodeChangeCallback) {
        self.callbacks.write().unwrap().push(changeCallback);
    }

    /// 获取指定节点类型的全部健康节点列表
    pub fn get_nodes(&self, nodeKind: NodeKind) -> Vec<NodeInfo> {
        self.nodes_by_kind
            .get(&nodeKind)
            .map(|nodeList| nodeList.as_ref().clone())
            .unwrap_or_default()
    }

    /// 按节点类型与节点 ID 精确查找单个健康节点信息
    pub fn get_node(&self, nodeKind: NodeKind, nodeId: NodeId) -> Option<NodeInfo> {
        self.nodes_by_kind
            .get(&nodeKind)?
            .iter()
            .find(|nodeInfo| nodeInfo.node_id == nodeId)
            .cloned()
    }

    /// 获取当前缓存的全部类型健康节点列表
    pub fn get_all_nodes(&self) -> Vec<NodeInfo> {
        let mut allNodes = Vec::new();
        for &nodeKind in NodeKind::all() {
            allNodes.extend(self.get_nodes(nodeKind));
        }
        allNodes
    }

    /// 选取指定节点类型的首个健康节点（适用于单例型服务）
    pub fn choose_single(&self, nodeKind: NodeKind) -> Option<NodeInfo> {
        self.nodes_by_kind
            .get(&nodeKind)
            .and_then(|nodeList| nodeList.first().cloned())
    }

    /// 按轮询策略从指定节点类型中选取一个健康节点
    pub fn choose_round_robin(&self, nodeKind: NodeKind) -> Option<NodeInfo> {
        let nodeList = self.nodes_by_kind.get(&nodeKind)?;
        if nodeList.is_empty() {
            return None;
        }
        let counter = self
            .round_robin_counters
            .entry(nodeKind)
            .or_insert_with(|| AtomicUsize::new(0));
        let selectedIndex = counter.fetch_add(1, Ordering::Relaxed) % nodeList.len();
        Some(nodeList[selectedIndex].clone())
    }
}

impl Default for NacosServiceDiscovery {
    fn default() -> Self {
        Self::new()
    }
}
