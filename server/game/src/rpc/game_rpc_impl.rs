use crate::modules::account::AccountService;
use crate::modules::gomoku::manager::GomokuSettleManager;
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
    // 五子棋结算管理器：当目标玩家已离线时执行离线直写 MongoDB 与 Redis 结算兜底
    #[inject]
    gomoku_settle_manager: Inject<GomokuSettleManager>,
}

#[tonic::async_trait]
impl GameRpcService for GameRpcImpl {
    async fn kick_account(
        &self,
        request: Request<GameKickAccountAsk>,
    ) -> Result<Response<GameKickAccountAnswer>, Status> {
        let ans = self
            .account_service
            .kick_account(request.into_inner())
            .await
            .unwrap_or(GameKickAccountAnswer { ok: false });
        Ok(Response::new(ans))
    }

    async fn push_to_player(
        &self,
        request: Request<GamePushPlayerAsk>,
    ) -> Result<Response<GamePushPlayerAnswer>, Status> {
        let ans = self
            .player_service
            .push_to_player(request.into_inner())
            .await
            .unwrap_or(GamePushPlayerAnswer { ok: false });
        Ok(Response::new(ans))
    }

    async fn notify_gomoku_match_success(
        &self,
        request: Request<GameGomokuMatchSuccessAsk>,
    ) -> Result<Response<GameGomokuMatchSuccessAnswer>, Status> {
        let ans = self
            .player_service
            .notify_gomoku_match_success(request.into_inner())
            .await
            .unwrap_or(GameGomokuMatchSuccessAnswer { ok: false });
        Ok(Response::new(ans))
    }

    async fn notify_gomoku_game_settle(
        &self,
        request: Request<GameGomokuSettleAsk>,
    ) -> Result<Response<GameGomokuSettleAnswer>, Status> {
        let ask = request.into_inner();
        // 在线玩家在 PlayerActor 串行结算；若已离线则直接更新 MongoDB 并刷新 Redis 排行榜
        let ans = match self.player_service.notify_gomoku_game_settle(ask.clone()).await {
            Some(online_ans) => online_ans,
            None => self.gomoku_settle_manager.settle_offline(&ask).await,
        };
        Ok(Response::new(ans))
    }
}
