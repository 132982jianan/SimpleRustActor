use crate::modules::actor_handler::{GomokuMatchActorHandler, GomokuRoomMgrActorHandler};
use crate::modules::gomoku_match::manager::GomokuMatchManager;
use crate::modules::gomoku_match::GomokuMatchService;
use crate::modules::gomoku_room_mgr::manager::GomokuRoomMgrManager;
use crate::modules::gomoku_room_mgr::GomokuRoomMgrService;
use crate::rpc::CenterRpcImpl;
use anyhow::Result;
use common::common_start::CommonStart;
use common::context::{NodeContext, NodeId, NodeKind};
use common::di::Container;
use common::nacos::NacosClient;
use common::proto::rpc::center_rpc_service_server::CenterRpcServiceServer;
use common::rpc::RpcServer;
use std::future::Future;
use std::sync::Arc;
use tonic::service::Routes;

/// Center 匹配与房间路由服唯一启动与优雅停机入口
pub struct CenterStart;

impl CenterStart {
    /// 一屏注册 Center 全部领域 Bean、ActorHandler 与 gRPC 实现至 DI 容器
    pub fn register_beans(container: &Container) {
        container
            ////////// 五子棋匹配与房间路由领域（4）//////////
            .provide(Arc::new(GomokuMatchManager::default()))
            .provide_service(Arc::new(GomokuMatchService::default()))
            .provide(Arc::new(GomokuRoomMgrManager))
            .provide_service(Arc::new(GomokuRoomMgrService::default()))
            ////////// ActorHandler 与 gRPC 服务（3）//////////
            .provide_actor_handler(Arc::new(GomokuMatchActorHandler::default()))
            .provide_actor_handler(Arc::new(GomokuRoomMgrActorHandler::default()))
            .provide(Arc::new(CenterRpcImpl::default()));
    }

    pub async fn run(nodeId: NodeId, shutdownSignal: impl Future<Output = ()>) -> Result<()> {
        let container = Container::global();
        CommonStart::register_common_beans(container);
        Self::register_beans(container);

        CommonStart::start_base(NodeKind::Center, nodeId).await?;

        let nodeInfo = NodeContext::self_node_info();
        let centerRpcImpl = (*container.must_get::<CenterRpcImpl>()).clone();
        let grpcRoutes = Routes::new(CenterRpcServiceServer::new(centerRpcImpl));
        let mut rpcServer = RpcServer::start(nodeInfo.private_rpc_port, grpcRoutes).await?;

        rpcServer.mark_ready().await;
        NacosClient::global().register_current_node().await?;
        CommonStart::log_node_started();

        shutdownSignal.await;

        NacosClient::global().deregister_current_node().await;
        rpcServer.stop().await;
        CommonStart::shutdown_base().await;
        Ok(())
    }
}
