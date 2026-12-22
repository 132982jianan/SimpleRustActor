use crate::modules::actor_handler::{GomokuMatchActorHandler, GomokuRoomMgrActorHandler};
use crate::modules::gomoku_match::manager::GomokuMatchManager;
use crate::modules::gomoku_match::GomokuMatchService;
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
            ////////// 五子棋匹配与房间路由领域（3）//////////
            .provide(Arc::new(GomokuMatchManager::default()))
            .provide_raw_service(Arc::new(GomokuMatchService::new()))
            .provide_raw_service(Arc::new(GomokuRoomMgrService::new()))
            ////////// ActorHandler 与 gRPC 服务（3）//////////
            .provide_actor_handler(Arc::new(GomokuMatchActorHandler::default()))
            .provide_actor_handler(Arc::new(GomokuRoomMgrActorHandler))
            .provide(Arc::new(CenterRpcImpl::default()));
    }

    pub async fn run(node_id: NodeId, shutdown: impl Future<Output = ()>) -> Result<()> {
        let container = Container::global();
        CommonStart::register_common_beans(container);
        Self::register_beans(container);

        CommonStart::start_base(NodeKind::Center, node_id).await?;

        let info = NodeContext::self_node_info();
        let rpc_impl = (*container.must_get::<CenterRpcImpl>()).clone();
        let routes = Routes::new(CenterRpcServiceServer::new(rpc_impl));
        let mut rpc_server = RpcServer::start(info.private_rpc_port, routes).await?;

        rpc_server.mark_ready().await;
        NacosClient::global().register_current_node().await?;

        shutdown.await;

        NacosClient::global().deregister_current_node().await;
        rpc_server.stop().await;
        CommonStart::shutdown_base().await;
        Ok(())
    }
}
