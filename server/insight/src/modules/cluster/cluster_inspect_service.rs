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

    /// 并发采集全集群所有已注册节点的运行状态、时钟与资源指标
    pub async fn inspect_all_nodes(&self) -> Vec<ClusterNodeStatusResponse> {
        // 1. 并发向全集群所有节点的 DaemonRpc 发起节点状态查询
        let daemonResults = Cluster::call_all_daemon(|mut daemonClient| async move {
            daemonClient
                .node_status(Cluster::request(DaemonNodeStatusAsk {}))
                .await
        })
        .await;

        // 2. 汇聚各节点成功指标或不可达错误信息并按节点类型与编号排序
        let mut nodeStatusList: Vec<ClusterNodeStatusResponse> = daemonResults
            .into_iter()
            .map(|(nodeInfo, callResult)| match callResult {
                Ok(nodeStatusAnswer) => ClusterNodeStatusResponse {
                    node_kind: nodeStatusAnswer.node_kind,
                    node_id: nodeStatusAnswer.node_id,
                    process_name: nodeStatusAnswer.process_name,
                    private_ip: nodeInfo.private_ip.clone(),
                    private_rpc_port: nodeInfo.private_rpc_port,
                    public_ip: nodeInfo.public_ip.clone(),
                    public_port: nodeInfo.exposed_public_port(),
                    reachable: true,
                    start_instant: nodeStatusAnswer.start_instant,
                    system_time_millis: nodeStatusAnswer.system_time_millis,
                    game_time_millis: nodeStatusAnswer.game_time_millis,
                    offset_millis: nodeStatusAnswer.offset_millis,
                    used_memory_mb: nodeStatusAnswer.used_memory_mb,
                    max_memory_mb: nodeStatusAnswer.max_memory_mb,
                    available_processors: nodeStatusAnswer.available_processors,
                    error: String::new(),
                },
                Err(errorMessage) => ClusterNodeStatusResponse {
                    node_kind: nodeInfo.kind.as_str().to_string(),
                    node_id: nodeInfo.node_id.id(),
                    process_name: nodeInfo.process_name.clone(),
                    private_ip: nodeInfo.private_ip.clone(),
                    private_rpc_port: nodeInfo.private_rpc_port,
                    public_ip: nodeInfo.public_ip.clone(),
                    public_port: nodeInfo.exposed_public_port(),
                    reachable: false,
                    start_instant: nodeInfo.start_instant,
                    system_time_millis: 0,
                    game_time_millis: 0,
                    offset_millis: 0,
                    used_memory_mb: 0,
                    max_memory_mb: 0,
                    available_processors: 0,
                    error: errorMessage,
                },
            })
            .collect();

        nodeStatusList.sort_by(|leftNode, rightNode| {
            leftNode
                .node_kind
                .cmp(&rightNode.node_kind)
                .then_with(|| leftNode.node_id.cmp(&rightNode.node_id))
        });
        nodeStatusList
    }

    /// 并发广播触发全集群所有节点执行 Luban 策划配置表热重载
    pub async fn reload_all_configs(&self) -> Vec<NodeConfigReloadResponse> {
        // 1. 并发向全集群所有节点的 DaemonRpc 广播 Luban 配置热重载指令
        let daemonResults = Cluster::call_all_daemon(|mut daemonClient| async move {
            daemonClient
                .reload_config(Cluster::request(DaemonReloadConfigAsk {}))
                .await
        })
        .await;

        // 2. 汇聚各节点热重载执行结果并按节点类型与编号排序
        let mut reloadResponseList: Vec<NodeConfigReloadResponse> = daemonResults
            .into_iter()
            .map(|(nodeInfo, callResult)| match callResult {
                Ok(reloadAnswer) => NodeConfigReloadResponse {
                    node_kind: reloadAnswer.node_kind,
                    node_id: reloadAnswer.node_id,
                    ok: reloadAnswer.ok,
                    message: reloadAnswer.message,
                },
                Err(errorMessage) => NodeConfigReloadResponse {
                    node_kind: nodeInfo.kind.as_str().to_string(),
                    node_id: nodeInfo.node_id.id(),
                    ok: false,
                    message: errorMessage,
                },
            })
            .collect();

        reloadResponseList.sort_by(|leftNode, rightNode| {
            leftNode
                .node_kind
                .cmp(&rightNode.node_kind)
                .then_with(|| leftNode.node_id.cmp(&rightNode.node_id))
        });
        reloadResponseList
    }
}

impl Default for ClusterInspectService {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for ClusterInspectService {}
