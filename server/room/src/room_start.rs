use crate::modules::actor_handler::GomokuRoomActorHandler;
use crate::modules::gomoku::manager::{GomokuRoomManager, GomokuRoomProtoManager};
use crate::modules::gomoku::GomokuRoomService;
use crate::rpc::GomokuRoomRpcImpl;
use anyhow::Result;
use common::common_start::CommonStart;
use common::context::{NodeContext, NodeId, NodeKind};
use common::di::Container;
use common::nacos::NacosClient;
use common::proto::rpc::gomoku_room_rpc_service_server::GomokuRoomRpcServiceServer;
use common::rpc::RpcServer;
use std::future::Future;
use std::sync::Arc;
use tonic::service::Routes;

/// Room 纯内存五子棋对局服唯一启动与优雅停机入口
pub struct RoomStart;

impl RoomStart {
    /// 一屏注册 Room 全部领域 Bean、ActorHandler 与 gRPC 实现至 DI 容器
    pub fn register_beans(container: &Container) {
        container
            ////////// 五子棋对局房间领域（3）//////////
            .provide(Arc::new(GomokuRoomProtoManager))
            .provide(Arc::new(GomokuRoomManager::default()))
            .provide_service(Arc::new(GomokuRoomService::default()))
            ////////// ActorHandler 与 gRPC 服务（2）//////////
            .provide_actor_handler(Arc::new(GomokuRoomActorHandler::default()))
            .provide(Arc::new(GomokuRoomRpcImpl::default()));
    }

    pub async fn run(nodeId: NodeId, shutdownSignal: impl Future<Output = ()>) -> Result<()> {
        let container = Container::global();
        CommonStart::register_common_beans(container);
        Self::register_beans(container);

        CommonStart::start_base(NodeKind::Room, nodeId).await?;

        let nodeInfo = NodeContext::self_node_info();
        let gomokuRoomRpcImpl = (*container.must_get::<GomokuRoomRpcImpl>()).clone();
        let grpcRoutes = Routes::new(GomokuRoomRpcServiceServer::new(gomokuRoomRpcImpl));
        let mut rpcServer = RpcServer::start(nodeInfo.private_rpc_port, grpcRoutes).await?;

        rpcServer.mark_ready().await;
        NacosClient::global().register_current_node().await?;
        CommonStart::log_node_started();

        shutdownSignal.await;

        NacosClient::global().deregister_current_node().await;
        container
            .must_get::<GomokuRoomService>()
            .call_all_gomoku_room_actor_shutdown("room server shutdown")
            .await;
        rpcServer.stop().await;
        CommonStart::shutdown_base().await;
        Ok(())
    }
}
