use crate::modules::gomoku::manager::{
    GomokuMatchManager, GomokuPlayManager, GomokuReplayManager, GomokuSettleManager,
};
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::{
    GomokuDrawOfferReq, GomokuDrawRespondReq, GomokuMatchCancelReq, GomokuMatchStartReq,
    GomokuMoveReq, GomokuReplayListReq, GomokuReplayPlayReq, GomokuResignReq,
};
use common::proto::rpc::{
    GameGomokuMatchSuccessAnswer, GameGomokuMatchSuccessAsk, GameGomokuSettleAnswer,
    GameGomokuSettleAsk,
};
use common::service::{Service, ServiceOrder};

/*
 功能：五子棋玩家侧领域对外唯一服务入口。
 */
#[derive(Default, Injectable)]
pub struct GomokuService {
    // 五子棋匹配管理器：处理快速匹配入队、取消退豆与匹配成局绑定逻辑
    #[inject]
    match_manager: Inject<GomokuMatchManager>,
    // 五子棋对局操作管理器：处理落子、认输与求和转发逻辑
    #[inject]
    play_manager: Inject<GomokuPlayManager>,
    // 五子棋结算管理器：处理在线终局结算与离线兜底落库逻辑
    #[inject]
    settle_manager: Inject<GomokuSettleManager>,
    // 五子棋棋谱回放管理器：处理 72 逻辑小时历史棋谱查询与播放逻辑
    #[inject]
    replay_manager: Inject<GomokuReplayManager>,
}

impl GomokuService {
    /// 处理开始五子棋快速匹配请求
    pub async fn handle_match_start(
        &self,
        playerActor: &mut PlayerActor,
        _gomokuMatchStartRequest: GomokuMatchStartReq,
    ) {
        self.match_manager.handle_match_start(playerActor).await;
    }

    /// 处理取消五子棋快速匹配请求
    pub async fn handle_match_cancel(
        &self,
        playerActor: &mut PlayerActor,
        _gomokuMatchCancelRequest: GomokuMatchCancelReq,
    ) {
        self.match_manager.handle_match_cancel(playerActor).await;
    }

    /// 处理五子棋落子请求
    pub async fn handle_move(
        &self,
        playerActor: &mut PlayerActor,
        gomokuMoveRequest: GomokuMoveReq,
    ) {
        self.play_manager
            .handle_move(playerActor, gomokuMoveRequest)
            .await;
    }

    /// 处理五子棋认输请求
    pub async fn handle_resign(
        &self,
        playerActor: &mut PlayerActor,
        _gomokuResignRequest: GomokuResignReq,
    ) {
        self.play_manager.handle_resign(playerActor).await;
    }

    /// 处理五子棋发起求和请求
    pub async fn handle_draw_offer(
        &self,
        playerActor: &mut PlayerActor,
        _gomokuDrawOfferRequest: GomokuDrawOfferReq,
    ) {
        self.play_manager.handle_draw_offer(playerActor).await;
    }

    /// 处理五子棋回应求和请求
    pub async fn handle_draw_respond(
        &self,
        playerActor: &mut PlayerActor,
        gomokuDrawRespondRequest: GomokuDrawRespondReq,
    ) {
        self.play_manager
            .handle_draw_respond(playerActor, gomokuDrawRespondRequest)
            .await;
    }

    /// 处理查询本人 72 逻辑小时五子棋历史棋谱列表请求
    pub async fn handle_replay_list(
        &self,
        playerActor: &mut PlayerActor,
        _gomokuReplayListRequest: GomokuReplayListReq,
    ) {
        self.replay_manager.handle_replay_list(playerActor).await;
    }

    /// 处理播放指定五子棋棋谱请求
    pub async fn handle_replay_play(
        &self,
        playerActor: &mut PlayerActor,
        gomokuReplayPlayRequest: GomokuReplayPlayReq,
    ) {
        self.replay_manager
            .handle_replay_play(playerActor, gomokuReplayPlayRequest)
            .await;
    }

    /// 在 PlayerActor 邮箱内绑定匹配成功的五子棋房间并推送开局通知
    pub async fn handle_match_success(
        &self,
        playerActor: &mut PlayerActor,
        gameGomokuMatchSuccessAsk: GameGomokuMatchSuccessAsk,
    ) -> Result<GameGomokuMatchSuccessAnswer, String> {
        self.match_manager
            .handle_match_success(playerActor, gameGomokuMatchSuccessAsk)
            .await
    }

    /// 在 PlayerActor 邮箱内执行在线玩家五子棋终局结算
    pub async fn handle_online_settle(
        &self,
        playerActor: &mut PlayerActor,
        gameGomokuSettleAsk: GameGomokuSettleAsk,
    ) -> Result<GameGomokuSettleAnswer, String> {
        self.settle_manager
            .handle_online_settle(playerActor, gameGomokuSettleAsk)
            .await
    }

    /// 当目标玩家已离线时，直接更新 MongoDB 与 Redis 排行榜执行离线终局结算兜底
    pub async fn settle_offline(
        &self,
        gameGomokuSettleAsk: &GameGomokuSettleAsk,
    ) -> GameGomokuSettleAnswer {
        self.settle_manager.settle_offline(gameGomokuSettleAsk).await
    }
}

#[async_trait]
impl Service for GomokuService {
    fn name(&self) -> &'static str {
        "GomokuService"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }
}
