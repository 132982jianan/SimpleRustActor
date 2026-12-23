use crate::modules::cluster::controller::cluster_nodes::{
    handle_cluster_nodes, ClusterNodesController,
};
use crate::modules::cluster::controller::reload_config::{
    handle_reload_config, ReloadConfigController,
};
use crate::modules::cluster::ClusterInspectService;
use crate::modules::game_time::controller::get_time::{handle_get_time, GetTimeController};
use crate::modules::game_time::controller::reset_time::{handle_reset_time, ResetTimeController};
use crate::modules::game_time::controller::update_time::{
    handle_update_time, UpdateTimeController,
};
use crate::modules::game_time::InsightTimeService;
use anyhow::Result;
use axum::routing::{get, post};
use common::common_start::CommonStart;
use common::context::{NodeContext, NodeId, NodeKind};
use common::di::Container;
use common::http::{AxumHttpServer, HttpRouteRegistry};
use common::nacos::NacosClient;
use common::rpc::RpcServer;
use std::future::Future;
use std::sync::Arc;
use tonic::service::Routes;

/// Insight 运维服唯一启动与优雅停机入口
pub struct InsightStart;

impl InsightStart {
    /// 一屏注册 Insight 全部领域 Bean 至 DI 容器
    pub fn register_beans(container: &Container) {
        container
            ////////// 集群巡检与配置热重载领域（3）//////////
            .provide_raw_service(Arc::new(ClusterInspectService::new()))
            .provide(Arc::new(ClusterNodesController::default()))
            .provide(Arc::new(ReloadConfigController::default()))
            ////////// 分布式逻辑时钟领域（4）//////////
            .provide_service(Arc::new(InsightTimeService::default()))
            .provide(Arc::new(GetTimeController::default()))
            .provide(Arc::new(UpdateTimeController::default()))
            .provide(Arc::new(ResetTimeController::default()));
    }

    pub async fn run(nodeId: NodeId, shutdownSignal: impl Future<Output = ()>) -> Result<()> {
        let container = Container::global();
        CommonStart::register_common_beans(container);
        Self::register_beans(container);

        CommonStart::start_base(NodeKind::Insight, nodeId).await?;

        let nodeInfo = NodeContext::self_node_info();
        let mut rpcServer = RpcServer::start(nodeInfo.private_rpc_port, Routes::default()).await?;

        let httpRouter = HttpRouteRegistry::new()
            .route("GET", "/api/nodes", get(handle_cluster_nodes))
            .route("POST", "/api/config/reload", post(handle_reload_config))
            .route("GET", "/api/game-time", get(handle_get_time))
            .route("POST", "/api/game-time/update", post(handle_update_time))
            .route("POST", "/api/game-time/reset", post(handle_reset_time))
            .into_router();
        let mut httpServer = AxumHttpServer::start(nodeInfo.public_http_port, httpRouter).await?;

        rpcServer.mark_ready().await;
        NacosClient::global().register_current_node().await?;
        CommonStart::log_node_started();

        shutdownSignal.await;

        NacosClient::global().deregister_current_node().await;
        httpServer.stop().await;
        rpcServer.stop().await;
        CommonStart::shutdown_base().await;
        Ok(())
    }
}
