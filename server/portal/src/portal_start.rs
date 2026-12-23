use crate::modules::game::controller::game_address::{handle_game_address, GameAddressController};
use crate::modules::game::controller::health::{handle_health, HealthController};
use crate::modules::game::GameRouteService;
use anyhow::Result;
use axum::routing::get;
use common::common_start::CommonStart;
use common::context::{NodeContext, NodeId, NodeKind};
use common::di::Container;
use common::http::{AxumHttpServer, HttpRouteRegistry};
use common::nacos::NacosClient;
use common::rpc::RpcServer;
use std::future::Future;
use std::sync::Arc;
use tonic::service::Routes;

/// Portal 入口服唯一启动与优雅停机入口
pub struct PortalStart;

impl PortalStart {
    /// 一屏注册 Portal 全部领域 Bean 至 DI 容器
    pub fn register_beans(container: &Container) {
        container
            ////////// 入口路由与健康检查领域（3）//////////
            .provide_raw_service(Arc::new(GameRouteService::new()))
            .provide(Arc::new(GameAddressController::default()))
            .provide(Arc::new(HealthController::default()));
    }

    pub async fn run(nodeId: NodeId, shutdownSignal: impl Future<Output = ()>) -> Result<()> {
        let container = Container::global();
        CommonStart::register_common_beans(container);
        Self::register_beans(container);

        CommonStart::start_base(NodeKind::Portal, nodeId).await?;

        let nodeInfo = NodeContext::self_node_info();
        let mut rpcServer = RpcServer::start(nodeInfo.private_rpc_port, Routes::default()).await?;

        let httpRouter = HttpRouteRegistry::new()
            .route("GET", "/game", get(handle_game_address))
            .route("GET", "/health", get(handle_health))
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
