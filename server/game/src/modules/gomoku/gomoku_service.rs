use crate::client_message::PlayerRequestRegistry;
use crate::modules::gomoku::handler::{
    GomokuDrawOfferHandler, GomokuDrawRespondHandler, GomokuMatchCancelHandler,
    GomokuMatchStartHandler, GomokuMoveHandler, GomokuReplayListHandler, GomokuReplayPlayHandler,
    GomokuResignHandler,
};
use crate::modules::gomoku::manager::{
    GomokuMatchManager, GomokuPlayManager, GomokuReplayManager,
};
use crate::modules::player::actor::PlayerActor;
use anyhow::Result;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::{
    GomokuDrawOfferReq, GomokuDrawRespondReq, GomokuMatchCancelReq, GomokuMatchStartReq,
    GomokuMoveReq, GomokuReplayListReq, GomokuReplayPlayReq, GomokuResignReq,
};
use common::service::{Service, ServiceOrder};

/*
 功能：五子棋玩家侧领域对外唯一服务入口。
 */
#[derive(Default, Injectable)]
pub struct GomokuService {
    // 玩家请求注册表：启动时注册全部 8 个五子棋客户端请求处理器
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 五子棋匹配管理器：处理快速匹配入队与取消退豆逻辑
    #[inject]
    match_manager: Inject<GomokuMatchManager>,
    // 五子棋对局操作管理器：处理落子、认输与求和转发逻辑
    #[inject]
    play_manager: Inject<GomokuPlayManager>,
    // 五子棋棋谱回放管理器：处理 72 逻辑小时历史棋谱查询与播放逻辑
    #[inject]
    replay_manager: Inject<GomokuReplayManager>,
    // 开始匹配协议处理器：注册至请求分发中心
    #[inject]
    match_start_handler: Inject<GomokuMatchStartHandler>,
    // 取消匹配协议处理器：注册至请求分发中心
    #[inject]
    match_cancel_handler: Inject<GomokuMatchCancelHandler>,
    // 落子协议处理器：注册至请求分发中心
    #[inject]
    move_handler: Inject<GomokuMoveHandler>,
    // 认输协议处理器：注册至请求分发中心
    #[inject]
    resign_handler: Inject<GomokuResignHandler>,
    // 发起求和协议处理器：注册至请求分发中心
    #[inject]
    draw_offer_handler: Inject<GomokuDrawOfferHandler>,
    // 回应求和协议处理器：注册至请求分发中心
    #[inject]
    draw_respond_handler: Inject<GomokuDrawRespondHandler>,
    // 历史棋谱列表协议处理器：注册至请求分发中心
    #[inject]
    replay_list_handler: Inject<GomokuReplayListHandler>,
    // 棋谱回放协议处理器：注册至请求分发中心
    #[inject]
    replay_play_handler: Inject<GomokuReplayPlayHandler>,
}

impl GomokuService {
    /// 处理开始五子棋快速匹配请求
    pub async fn handle_match_start(
        &self,
        playerActor: &mut PlayerActor,
        _gomokuMatchStartReq: GomokuMatchStartReq,
    ) {
        self.match_manager.handle_match_start(playerActor).await;
    }

    /// 处理取消五子棋快速匹配请求
    pub async fn handle_match_cancel(
        &self,
        playerActor: &mut PlayerActor,
        _gomokuMatchCancelReq: GomokuMatchCancelReq,
    ) {
        self.match_manager.handle_match_cancel(playerActor).await;
    }

    /// 处理五子棋落子请求
    pub async fn handle_move(&self, playerActor: &mut PlayerActor, gomokuMoveReq: GomokuMoveReq) {
        self.play_manager
            .handle_move(playerActor, gomokuMoveReq)
            .await;
    }

    /// 处理五子棋认输请求
    pub async fn handle_resign(
        &self,
        playerActor: &mut PlayerActor,
        _gomokuResignReq: GomokuResignReq,
    ) {
        self.play_manager.handle_resign(playerActor).await;
    }

    /// 处理五子棋发起求和请求
    pub async fn handle_draw_offer(
        &self,
        playerActor: &mut PlayerActor,
        _gomokuDrawOfferReq: GomokuDrawOfferReq,
    ) {
        self.play_manager.handle_draw_offer(playerActor).await;
    }

    /// 处理五子棋回应求和请求
    pub async fn handle_draw_respond(
        &self,
        playerActor: &mut PlayerActor,
        gomokuDrawRespondReq: GomokuDrawRespondReq,
    ) {
        self.play_manager
            .handle_draw_respond(playerActor, gomokuDrawRespondReq)
            .await;
    }

    /// 处理查询本人 72 逻辑小时五子棋历史棋谱列表请求
    pub async fn handle_replay_list(
        &self,
        playerActor: &mut PlayerActor,
        _gomokuReplayListReq: GomokuReplayListReq,
    ) {
        self.replay_manager.handle_replay_list(playerActor).await;
    }

    /// 处理播放指定五子棋棋谱请求
    pub async fn handle_replay_play(
        &self,
        playerActor: &mut PlayerActor,
        gomokuReplayPlayReq: GomokuReplayPlayReq,
    ) {
        self.replay_manager
            .handle_replay_play(playerActor, gomokuReplayPlayReq)
            .await;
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

    async fn on_init(&self) -> Result<()> {
        self.request_registry
            .register_player(self.match_start_handler.arc());
        self.request_registry
            .register_player(self.match_cancel_handler.arc());
        self.request_registry
            .register_player(self.move_handler.arc());
        self.request_registry
            .register_player(self.resign_handler.arc());
        self.request_registry
            .register_player(self.draw_offer_handler.arc());
        self.request_registry
            .register_player(self.draw_respond_handler.arc());
        self.request_registry
            .register_player(self.replay_list_handler.arc());
        self.request_registry
            .register_player(self.replay_play_handler.arc());
        Ok(())
    }
}
