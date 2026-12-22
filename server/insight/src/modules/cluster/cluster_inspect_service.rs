use crate::modules::cluster::model::{ClusterNodeStatusResponse, NodeConfigReloadResponse};
use async_trait::async_trait;
use common::proto::rpc::{DaemonNodeStatusAsk, DaemonReloadConfigAsk};
use common::rpc::Cluster;
use common::service::Service;

/// 集群巡检与全服配置热重载服务
pub struct ClusterInspectService;

impl ClusterInspectService {
    pub fn new() -> Self {
        Self
    }

    pub async fn inspect_all_nodes(&self) -> Vec<ClusterNodeStatusResponse> {
        let results = Cluster::call_all_daemon(|mut client| async move {
            client
                .node_status(Cluster::request(DaemonNodeStatusAsk {}))
                .await
        })
        .await;

        let mut list: Vec<ClusterNodeStatusResponse> = results
            .into_iter()
            .map(|(node, res)| match res {
                Ok(ans) => ClusterNodeStatusResponse {
                    node_kind: ans.node_kind,
                    node_id: ans.node_id,
                    process_name: ans.process_name,
                    private_ip: node.private_ip.clone(),
                    private_rpc_port: node.private_rpc_port,
                    public_ip: node.public_ip.clone(),
                    public_port: node.exposed_public_port(),
                    reachable: true,
                    start_instant: ans.start_instant,
                    system_time_millis: ans.system_time_millis,
                    game_time_millis: ans.game_time_millis,
                    offset_millis: ans.offset_millis,
                    used_memory_mb: ans.used_memory_mb,
                    max_memory_mb: ans.max_memory_mb,
                    available_processors: ans.available_processors,
                    error: String::new(),
                },
                Err(err) => ClusterNodeStatusResponse {
                    node_kind: node.kind.as_str().to_string(),
                    node_id: node.node_id.id(),
                    process_name: node.process_name.clone(),
                    private_ip: node.private_ip.clone(),
                    private_rpc_port: node.private_rpc_port,
                    public_ip: node.public_ip.clone(),
                    public_port: node.exposed_public_port(),
                    reachable: false,
                    start_instant: node.start_instant,
                    system_time_millis: 0,
                    game_time_millis: 0,
                    offset_millis: 0,
                    used_memory_mb: 0,
                    max_memory_mb: 0,
                    available_processors: 0,
                    error: err,
                },
            })
            .collect();

        list.sort_by(|a, b| {
            a.node_kind
                .cmp(&b.node_kind)
                .then_with(|| a.node_id.cmp(&b.node_id))
        });
        list
    }

    pub async fn reload_all_configs(&self) -> Vec<NodeConfigReloadResponse> {
        let results = Cluster::call_all_daemon(|mut client| async move {
            client
                .reload_config(Cluster::request(DaemonReloadConfigAsk {}))
                .await
        })
        .await;

        let mut list: Vec<NodeConfigReloadResponse> = results
            .into_iter()
            .map(|(node, res)| match res {
                Ok(ans) => NodeConfigReloadResponse {
                    node_kind: ans.node_kind,
                    node_id: ans.node_id,
                    ok: ans.ok,
                    message: ans.message,
                },
                Err(err) => NodeConfigReloadResponse {
                    node_kind: node.kind.as_str().to_string(),
                    node_id: node.node_id.id(),
                    ok: false,
                    message: err,
                },
            })
            .collect();

        list.sort_by(|a, b| {
            a.node_kind
                .cmp(&b.node_kind)
                .then_with(|| a.node_id.cmp(&b.node_id))
        });
        list
    }
}

impl Default for ClusterInspectService {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for ClusterInspectService {
    fn name(&self) -> &'static str {
        "ClusterInspectService"
    }
}
