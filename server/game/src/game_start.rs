use crate::client_message::PlayerRequestRegistry;
use crate::modules::account::handler::{AccountLoginHandler, SectorListHandler};
use crate::modules::account::manager::{AccountManager, AccountProtoManager};
use crate::modules::account::AccountService;
use crate::modules::actor_handler::{AccountActorHandler, PlayerActorHandler, SessionActorHandler};
use crate::modules::chat::handler::{ChatHistoryHandler, ChatSendHandler};
use crate::modules::chat::manager::{ChatManager, ChatProtoManager};
use crate::modules::chat::ChatService;
use crate::modules::gomoku::handler::{
    GomokuDrawOfferHandler, GomokuDrawRespondHandler, GomokuMatchCancelHandler,
    GomokuMatchStartHandler, GomokuMoveHandler, GomokuReplayListHandler, GomokuReplayPlayHandler,
    GomokuResignHandler,
};
use crate::modules::gomoku::manager::{
    GomokuMatchManager, GomokuPlayManager, GomokuProtoManager, GomokuReplayManager,
    GomokuSettleManager,
};
use crate::modules::gomoku::GomokuService;
use crate::modules::player::handler::PlayerLoginHandler;
use crate::modules::player::manager::PlayerManager;
use crate::modules::player::PlayerService;
use crate::modules::rank::handler::RankListHandler;
use crate::modules::rank::manager::{RankManager, RankProtoManager};
use crate::modules::rank::RankService;
use crate::modules::session::handler::HeartBeatHandler;
use crate::modules::session::manager::SessionManager;
use crate::modules::session::SessionService;
use crate::modules::shop::handler::{ShopBuyHandler, ShopListHandler};
use crate::modules::shop::manager::{ShopManager, ShopProtoManager};
use crate::modules::shop::ShopService;
use crate::net::GameWsServer;
use crate::rpc::GameRpcImpl;
use anyhow::Result;
use common::common_start::CommonStart;
use common::context::{NodeContext, NodeId, NodeKind};
use common::di::Container;
use common::nacos::NacosClient;
use common::proto::rpc::game_rpc_service_server::GameRpcServiceServer;
use common::rpc::RpcServer;
use std::future::Future;
use std::sync::Arc;
use tonic::service::Routes;

/// Game 逻辑与接入服唯一启动与优雅停机入口
pub struct GameStart;

impl GameStart {
    /// 一屏注册 Game 节点全部领域 Bean、协议处理器、ActorHandler 与 gRPC 实现至 DI 容器
    pub fn register_beans(container: &Container) {
        container
            ////////// 协议分发注册表（1）//////////
            .provide_raw_service(Arc::new(PlayerRequestRegistry::new()))
            ////////// 会话领域（3）//////////
            .provide(Arc::new(SessionManager::default()))
            .provide(Arc::new(HeartBeatHandler::default()))
            .provide_service(Arc::new(SessionService::default()))
            ////////// 账号领域（5）//////////
            .provide(Arc::new(AccountProtoManager))
            .provide(Arc::new(AccountManager::default()))
            .provide(Arc::new(AccountLoginHandler::default()))
            .provide(Arc::new(SectorListHandler::default()))
            .provide_service(Arc::new(AccountService::default()))
            ////////// 玩家主档领域（3）//////////
            .provide(Arc::new(PlayerManager::default()))
            .provide(Arc::new(PlayerLoginHandler::default()))
            .provide_service(Arc::new(PlayerService::default()))
            ////////// 商城领域（5）//////////
            .provide(Arc::new(ShopProtoManager::default()))
            .provide(Arc::new(ShopManager::default()))
            .provide(Arc::new(ShopListHandler::default()))
            .provide(Arc::new(ShopBuyHandler::default()))
            .provide_service(Arc::new(ShopService::default()))
            ////////// 排行榜领域（4）//////////
            .provide(Arc::new(RankProtoManager))
            .provide(Arc::new(RankManager::default()))
            .provide(Arc::new(RankListHandler::default()))
            .provide_service(Arc::new(RankService::default()))
            ////////// 房间聊天领域（5）//////////
            .provide(Arc::new(ChatProtoManager))
            .provide(Arc::new(ChatManager::default()))
            .provide(Arc::new(ChatHistoryHandler::default()))
            .provide(Arc::new(ChatSendHandler::default()))
            .provide_service(Arc::new(ChatService::default()))
            ////////// 经典五子棋领域（14）//////////
            .provide(Arc::new(GomokuProtoManager))
            .provide(Arc::new(GomokuMatchManager::default()))
            .provide(Arc::new(GomokuPlayManager::default()))
            .provide(Arc::new(GomokuSettleManager::default()))
            .provide(Arc::new(GomokuReplayManager::default()))
            .provide(Arc::new(GomokuMatchStartHandler::default()))
            .provide(Arc::new(GomokuMatchCancelHandler::default()))
            .provide(Arc::new(GomokuMoveHandler::default()))
            .provide(Arc::new(GomokuResignHandler::default()))
            .provide(Arc::new(GomokuDrawOfferHandler::default()))
            .provide(Arc::new(GomokuDrawRespondHandler::default()))
            .provide(Arc::new(GomokuReplayListHandler::default()))
            .provide(Arc::new(GomokuReplayPlayHandler::default()))
            .provide_service(Arc::new(GomokuService::default()))
            ////////// ActorHandler 与 gRPC 服务（4）//////////
            .provide_actor_handler(Arc::new(SessionActorHandler::default()))
            .provide_actor_handler(Arc::new(AccountActorHandler::default()))
            .provide_actor_handler(Arc::new(PlayerActorHandler::default()))
            .provide(Arc::new(GameRpcImpl::default()));
    }

    pub async fn run(node_id: NodeId, shutdown: impl Future<Output = ()>) -> Result<()> {
        let container = Container::global();
        CommonStart::register_common_beans(container);
        Self::register_beans(container);

        CommonStart::start_base(NodeKind::Game, node_id).await?;

        let info = NodeContext::self_node_info();
        let rpc_impl = (*container.must_get::<GameRpcImpl>()).clone();
        let routes = Routes::new(GameRpcServiceServer::new(rpc_impl));
        let mut rpc_server = RpcServer::start(info.private_rpc_port, routes).await?;
        let mut ws_server = GameWsServer::start(info.public_ws_port).await?;

        rpc_server.mark_ready().await;
        NacosClient::global().register_current_node().await?;

        shutdown.await;

        NacosClient::global().deregister_current_node().await;
        ws_server.stop().await;
        container
            .must_get::<SessionService>()
            .shutdown_all_sessions("game server shutdown")
            .await;
        rpc_server.stop().await;
        CommonStart::shutdown_base().await;
        Ok(())
    }
}
