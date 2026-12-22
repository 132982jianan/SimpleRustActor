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
            .provide_raw_service(Arc::new(GomokuRoomService::new()))
            ////////// ActorHandler 与 gRPC 服务（2）//////////
            .provide_actor_handler(Arc::new(GomokuRoomActorHandler::default()))
            .provide(Arc::new(GomokuRoomRpcImpl::default()));
    }

    pub async fn run(node_id: NodeId, shutdown: impl Future<Output = ()>) -> Result<()> {
        let container = Container::global();
        CommonStart::register_common_beans(container);
        Self::register_beans(container);

        CommonStart::start_base(NodeKind::Room, node_id).await?;

        let info = NodeContext::self_node_info();
        let rpc_impl = (*container.must_get::<GomokuRoomRpcImpl>()).clone();
        let routes = Routes::new(GomokuRoomRpcServiceServer::new(rpc_impl));
        let mut rpc_server = RpcServer::start(info.private_rpc_port, routes).await?;

        rpc_server.mark_ready().await;
        NacosClient::global().register_current_node().await?;

        shutdown.await;

        NacosClient::global().deregister_current_node().await;
        container
            .must_get::<GomokuRoomService>()
            .shutdown_all_rooms("room server shutdown")
            .await;
        rpc_server.stop().await;
        CommonStart::shutdown_base().await;
        Ok(())
    }
}
