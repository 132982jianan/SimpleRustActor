use crate::modules::cluster::model::NodeConfigReloadResponse;
use crate::modules::cluster::ClusterInspectService;
use axum::Json;
use common::di::{Container, Inject, Injectable};

/// POST /api/config/reload 控制器（通过 #[inject] 自动注入 ClusterInspectService）
#[derive(Default, Injectable)]
pub struct ReloadConfigController {
    // 集群巡检领域服务：向全集群在线节点广播 Luban 配置表热重载指令
    #[inject]
    cluster_inspect_service: Inject<ClusterInspectService>,
}

impl ReloadConfigController {
    pub async fn handle(&self) -> Vec<NodeConfigReloadResponse> {
        self.cluster_inspect_service.reload_all_configs().await
    }
}

pub async fn handle_reload_config() -> Json<Vec<NodeConfigReloadResponse>> {
    Json(
        Container::global()
            .must_get::<ReloadConfigController>()
            .handle()
            .await,
    )
}
