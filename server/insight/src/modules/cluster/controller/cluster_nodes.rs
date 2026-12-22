use crate::modules::cluster::model::ClusterNodeStatusResponse;
use crate::modules::cluster::ClusterInspectService;
use axum::Json;
use common::di::{Container, Inject, Injectable};

/// GET /api/nodes 控制器（通过 #[inject] 自动注入 ClusterInspectService）
#[derive(Default, Injectable)]
pub struct ClusterNodesController {
    // 集群巡检领域服务：实时探测全集群节点可达性、在线人数与 CPU/内存负载
    #[inject]
    cluster_inspect_service: Inject<ClusterInspectService>,
}

impl ClusterNodesController {
    pub async fn handle(&self) -> Vec<ClusterNodeStatusResponse> {
        self.cluster_inspect_service.inspect_all_nodes().await
    }
}

pub async fn handle_cluster_nodes() -> Json<Vec<ClusterNodeStatusResponse>> {
    Json(
        Container::global()
            .must_get::<ClusterNodesController>()
            .handle()
            .await,
    )
}
