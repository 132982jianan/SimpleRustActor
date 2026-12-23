use crate::client_message::PlayerRequestRegistry;
use crate::modules::account::handler::{PlayerLoginHandler, SectorListHandler};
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
use crate::modules::player::manager::PlayerManager;
use crate::modules::player::PlayerService;
use crate::modules::rank::handler::RankListHandler;
use crate::modules::rank::manager::{RankManager, RankProtoManager};
use crate::modules::rank::RankService;
use crate::modules::session::handler::{AccountLoginHandler, HeartBeatHandler};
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
    /// 一屏注册 Game 节点全部领域 Bean、ActorHandler、gRPC 实现与客户端协议路由至 DI 容器
    pub fn register_beans(container: &Container) {
        let requestRegistry = Arc::new(PlayerRequestRegistry::new());

        container
            ////////// 1. 客户端协议分发注册表（1）//////////
            .provide_raw_service(requestRegistry.clone())
            ////////// 2. 会话、账号与玩家主档领域（7）//////////
            .provide(Arc::new(SessionManager::default()))
            .provide_service(Arc::new(SessionService::default()))
            .provide(Arc::new(AccountProtoManager))
            .provide(Arc::new(AccountManager::default()))
            .provide_service(Arc::new(AccountService::default()))
            .provide(Arc::new(PlayerManager::default()))
            .provide_service(Arc::new(PlayerService::default()))
            ////////// 3. 商城、排行榜与房间聊天领域（9）//////////
            .provide(Arc::new(ShopProtoManager::default()))
            .provide(Arc::new(ShopManager::default()))
            .provide_service(Arc::new(ShopService::default()))
            .provide(Arc::new(RankProtoManager))
            .provide(Arc::new(RankManager::default()))
            .provide_service(Arc::new(RankService::default()))
            .provide(Arc::new(ChatProtoManager))
            .provide(Arc::new(ChatManager::default()))
            .provide_service(Arc::new(ChatService::default()))
            ////////// 4. 经典五子棋领域（6）//////////
            .provide(Arc::new(GomokuProtoManager))
            .provide(Arc::new(GomokuMatchManager::default()))
            .provide(Arc::new(GomokuPlayManager::default()))
            .provide(Arc::new(GomokuSettleManager::default()))
            .provide(Arc::new(GomokuReplayManager::default()))
            .provide_service(Arc::new(GomokuService::default()))
            ////////// 5. ActorHandler 与 gRPC 服务（4）//////////
            .provide_actor_handler(Arc::new(SessionActorHandler::default()))
            .provide_actor_handler(Arc::new(AccountActorHandler::default()))
            .provide_actor_handler(Arc::new(PlayerActorHandler::default()))
            .provide(Arc::new(GameRpcImpl::default()));

        // 统一绑定全部 17 个客户端上行协议处理器（启动期强校验奇数 MsgId 零重复、零遗漏）
        Self::register_client_handlers(container, &requestRegistry);
    }

    /// 在启动类集中注册全部客户端上行协议 Handler（业务 Service 仅保留纯业务逻辑）
    fn register_client_handlers(container: &Container, requestRegistry: &PlayerRequestRegistry) {
        ////////// 会话阶段协议（2）//////////
        requestRegistry.bind_session(container, Arc::new(HeartBeatHandler::default())); // 客户端心跳保活与服务器逻辑时钟校时
        requestRegistry.bind_session(container, Arc::new(AccountLoginHandler::default())); // 账号登录校验与跨服原子占位绑定

        ////////// 账号选服阶段协议（2）//////////
        requestRegistry.bind_account(container, Arc::new(SectorListHandler::default())); // 拉取默认 1 服区服列表与角色摘要
        requestRegistry.bind_account(container, Arc::new(PlayerLoginHandler::default())); // 选服进入游戏并拉起 PlayerActor

        ////////// 商城协议（2）//////////
        requestRegistry.bind_player(container, Arc::new(ShopListHandler::default())); // 查询当日商城货架与今日已购额度
        requestRegistry.bind_player(container, Arc::new(ShopBuyHandler::default())); // 免费每日领豆与模拟购豆限购结算

        ////////// 排行榜协议（1）//////////
        requestRegistry.bind_player(container, Arc::new(RankListHandler::default())); // 查询积分榜或豆子榜实时 TopN 与个人排名

        ////////// 房间聊天协议（2）//////////
        requestRegistry.bind_player(container, Arc::new(ChatHistoryHandler::default())); // 拉取五子棋房间近 50 条聊天历史
        requestRegistry.bind_player(container, Arc::new(ChatSendHandler::default())); // 发送五子棋房间聊天消息并广播给对手

        ////////// 经典五子棋协议（8）//////////
        requestRegistry.bind_player(container, Arc::new(GomokuMatchStartHandler::default())); // 预扣入场豆并加入五子棋快速匹配队列
        requestRegistry.bind_player(container, Arc::new(GomokuMatchCancelHandler::default())); // 取消五子棋匹配队列并退还入场豆
        requestRegistry.bind_player(container, Arc::new(GomokuMoveHandler::default())); // 落子、五连判胜并广播棋局进度
        requestRegistry.bind_player(container, Arc::new(GomokuResignHandler::default())); // 主动认输并触发终局结算
        requestRegistry.bind_player(container, Arc::new(GomokuDrawOfferHandler::default())); // 向对手发起和棋请求
        requestRegistry.bind_player(container, Arc::new(GomokuDrawRespondHandler::default())); // 同意或拒绝对手的和棋请求
        requestRegistry.bind_player(container, Arc::new(GomokuReplayListHandler::default())); // 查询本人 72 逻辑小时有效历史棋谱列表
        requestRegistry.bind_player(container, Arc::new(GomokuReplayPlayHandler::default())); // 播放指定历史棋谱完整操作序列
    }

    pub async fn run(nodeId: NodeId, shutdownSignal: impl Future<Output = ()>) -> Result<()> {
        let container = Container::global();
        CommonStart::register_common_beans(container);
        Self::register_beans(container);

        CommonStart::start_base(NodeKind::Game, nodeId).await?;

        let nodeInfo = NodeContext::self_node_info();
        let gameRpcImpl = (*container.must_get::<GameRpcImpl>()).clone();
        let grpcRoutes = Routes::new(GameRpcServiceServer::new(gameRpcImpl));
        let mut rpcServer = RpcServer::start(nodeInfo.private_rpc_port, grpcRoutes).await?;
        let mut webSocketServer = GameWsServer::start(nodeInfo.public_ws_port).await?;

        rpcServer.mark_ready().await;
        NacosClient::global().register_current_node().await?;
        CommonStart::log_node_started();

        shutdownSignal.await;

        NacosClient::global().deregister_current_node().await;
        webSocketServer.stop().await;
        // 对齐 KT GameStart.stop：先优雅登出全部在线 AccountActor（等待玩家落盘与释放占位），再关闭剩余 SessionActor
        container
            .must_get::<AccountService>()
            .call_all_account_actor_shutdown()
            .await;
        container
            .must_get::<SessionService>()
            .call_all_session_actor_shutdown("服务器正在关闭维护")
            .await;
        rpcServer.stop().await;
        CommonStart::shutdown_base().await;
        Ok(())
    }
}
