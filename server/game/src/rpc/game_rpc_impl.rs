use crate::modules::account::AccountService;
use crate::modules::gomoku::GomokuService;
use crate::modules::player::PlayerService;
use common::di::{Inject, Injectable};
use common::proto::rpc::game_rpc_service_server::GameRpcService;
use common::proto::rpc::{
    GameGomokuMatchSuccessAnswer, GameGomokuMatchSuccessAsk, GameGomokuSettleAnswer,
    GameGomokuSettleAsk, GameKickAccountAnswer, GameKickAccountAsk, GamePushPlayerAnswer,
    GamePushPlayerAsk,
};
use tonic::{Request, Response, Status};

/// Game 节点内部 gRPC 服务实现（通过 #[inject] 自动注入依赖）
#[derive(Clone, Default, Injectable)]
pub struct GameRpcImpl {
    // 账号领域服务：受理跨 Game 节点发来的顶号互踢 RPC 请求
    #[inject]
    account_service: Inject<AccountService>,
    // 玩家领域服务：受理 Room/Center 发来的下行推送、匹配成局与在线结算 RPC 请求
    #[inject]
    player_service: Inject<PlayerService>,
    // 五子棋领域服务：当目标玩家已离线时执行离线直写 MongoDB 与 Redis 结算兜底
    #[inject]
    gomoku_service: Inject<GomokuService>,
}

#[tonic::async_trait]
impl GameRpcService for GameRpcImpl {
    /// 受理跨 Game 节点发来的账号顶号互踢 RPC 请求
    async fn kick_account(
        &self,
        grpcRequest: Request<GameKickAccountAsk>,
    ) -> Result<Response<GameKickAccountAnswer>, Status> {
        let gameKickAccountAnswer = self
            .account_service
            .call_account_actor_kick(grpcRequest.into_inner())
            .await;
        Ok(Response::new(gameKickAccountAnswer))
    }

    /// 受理 Center/Room 发来的下行推送请求并转发至目标 PlayerActor
    async fn push_to_player(
        &self,
        grpcRequest: Request<GamePushPlayerAsk>,
    ) -> Result<Response<GamePushPlayerAnswer>, Status> {
        let gamePushPlayerAnswer = self
            .player_service
            .call_player_actor_push(grpcRequest.into_inner())
            .await;
        Ok(Response::new(gamePushPlayerAnswer))
    }

    /// 受理五子棋匹配成功通知并转发至目标 PlayerActor 绑定房间路由
    async fn notify_gomoku_match_success(
        &self,
        grpcRequest: Request<GameGomokuMatchSuccessAsk>,
    ) -> Result<Response<GameGomokuMatchSuccessAnswer>, Status> {
        let gameGomokuMatchSuccessAnswer = self
            .player_service
            .call_player_actor_gomoku_match_success(grpcRequest.into_inner())
            .await;
        Ok(Response::new(gameGomokuMatchSuccessAnswer))
    }

    /// 受理五子棋终局结算通知，在线走 PlayerActor 结算、离线走直写兜底
    async fn notify_gomoku_game_settle(
        &self,
        grpcRequest: Request<GameGomokuSettleAsk>,
    ) -> Result<Response<GameGomokuSettleAnswer>, Status> {
        // 1. 优先尝试投递至在线 PlayerActor 串行结算，若玩家已离线则走直写 MongoDB 与刷榜兜底
        let gameGomokuSettleAsk = grpcRequest.into_inner();
        let gameGomokuSettleAnswer = match self
            .player_service
            .call_player_actor_gomoku_game_settle(gameGomokuSettleAsk.clone())
            .await
        {
            Some(onlineSettleAnswer) => onlineSettleAnswer,
            None => self.gomoku_service.settle_offline(&gameGomokuSettleAsk).await,
        };
        Ok(Response::new(gameGomokuSettleAnswer))
    }
}
