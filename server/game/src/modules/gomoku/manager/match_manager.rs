use crate::modules::gomoku::manager::GomokuProtoManager;
use crate::modules::player::actor::PlayerActor;
use crate::modules::player::PlayerService;
use crate::modules::rank::RankService;
use common::context::NodeContext;
use common::di::{Inject, Injectable};
use common::modules::room::RoomConfigModule;
use common::proto::proto::ErrorCode;
use common::proto::rpc::{
    CenterCancelGomokuMatchAsk, CenterJoinGomokuMatchAsk, GameGomokuMatchSuccessAnswer,
    GameGomokuMatchSuccessAsk,
};
use common::rpc::Cluster;
use tracing::info;

/*
 功能：五子棋匹配与无锁入场豆预扣/回滚管理器（在 PlayerActor 邮箱串行执行）。
 */
#[derive(Default, Injectable)]
pub struct GomokuMatchManager {
    // 玩家领域服务：用于向玩家客户端发送匹配响应、匹配成功推送与资产变动同步
    #[inject]
    player_service: Inject<PlayerService>,
    // 五子棋协议组装管理器：统一构建匹配开始/取消响应与匹配成功推送协议
    #[inject]
    gomoku_proto_manager: Inject<GomokuProtoManager>,
    // 房间配置模块：读取每局五子棋匹配入场费配置（match_entry_fee）
    #[inject]
    room_config: Inject<RoomConfigModule>,
    // 排行榜领域服务：预扣或退还入场豆后同步玩家豆子榜排名
    #[inject]
    rank_service: Inject<RankService>,
}

impl GomokuMatchManager {
    /// 处理玩家开始五子棋匹配请求，预扣入场豆并调用 Center 入队（失败回滚）
    pub async fn handle_match_start(&self, playerActor: &mut PlayerActor) {
        // 1. 校验玩家不在房、未在排队且豆子余额满足入场费要求
        let Some(playerState) = playerActor.state_mut() else {
            return;
        };
        if playerState.room_id > 0 {
            let matchStartResponse = self.gomoku_proto_manager.build_match_start_resp(
                ErrorCode::MatchAlreadyInRoom as i32,
                playerState.player.beans,
                0,
            );
            self.player_service
                .post_to_client(playerState, &matchStartResponse);
            return;
        }
        if playerState.matching {
            let matchStartResponse = self.gomoku_proto_manager.build_match_start_resp(
                ErrorCode::MatchAlreadyInQueue as i32,
                playerState.player.beans,
                0,
            );
            self.player_service
                .post_to_client(playerState, &matchStartResponse);
            return;
        }

        let matchEntryFee = self.room_config.get().match_entry_fee;
        if playerState.player.beans < matchEntryFee {
            let matchStartResponse = self.gomoku_proto_manager.build_match_start_resp(
                ErrorCode::BeanNotEnough as i32,
                playerState.player.beans,
                0,
            );
            self.player_service
                .post_to_client(playerState, &matchStartResponse);
            return;
        }

        // 2. 先在 PlayerActor 内预扣入场豆并标记排队，再调用 Center 入队
        playerState.player.beans -= matchEntryFee;
        playerState.matching = true;
        let playerBrief = playerState.player.to_brief(true);
        let selfGameNodeId = NodeContext::node_id().id();

        let joinMatchAnswer = Cluster::call_center(move |mut centerClient| async move {
            centerClient
                .join_gomoku_match(Cluster::request(CenterJoinGomokuMatchAsk {
                    brief: Some(playerBrief),
                    game_node_id: selfGameNodeId,
                }))
                .await
        })
        .await;

        // 3. 入队成功则立即落盘刷榜并推送状态，失败或超时则原地全额退豆回滚
        match joinMatchAnswer {
            Some(answer) if answer.code == ErrorCode::ErrOk as i32 => {
                playerState.mark_dirty();
                self.player_service.flush_player(playerState).await;
                self.rank_service
                    .sync_player_ranks(&playerState.player)
                    .await;
                let matchStartResponse = self.gomoku_proto_manager.build_match_start_resp(
                    ErrorCode::ErrOk as i32,
                    playerState.player.beans,
                    answer.queue_size,
                );
                self.player_service
                    .post_to_client(playerState, &matchStartResponse);
                self.player_service.post_player_info_sync(playerState);
            }
            otherAnswer => {
                // 全额回滚入场豆
                playerState.player.beans += matchEntryFee;
                playerState.matching = false;
                let errorCode = otherAnswer
                    .map(|answer| answer.code)
                    .unwrap_or(ErrorCode::ErrServerBusy as i32);
                let matchStartResponse = self.gomoku_proto_manager.build_match_start_resp(
                    errorCode,
                    playerState.player.beans,
                    0,
                );
                self.player_service
                    .post_to_client(playerState, &matchStartResponse);
            }
        }
    }

    /// 处理玩家取消五子棋匹配请求，出队成功后退还入场豆
    pub async fn handle_match_cancel(&self, playerActor: &mut PlayerActor) {
        // 1. 校验玩家当前处于匹配排队状态，并调用 Center 请求移出队列
        let Some(playerState) = playerActor.state_mut() else {
            return;
        };
        if !playerState.matching {
            let matchCancelResponse = self.gomoku_proto_manager.build_match_cancel_resp(
                ErrorCode::MatchNotInQueue as i32,
                playerState.player.beans,
            );
            self.player_service
                .post_to_client(playerState, &matchCancelResponse);
            return;
        }

        let playerId = playerState.player.player_id;
        let cancelMatchAnswer = Cluster::call_center(move |mut centerClient| async move {
            centerClient
                .cancel_gomoku_match(Cluster::request(CenterCancelGomokuMatchAsk {
                    player_id: playerId,
                }))
                .await
        })
        .await;

        // 2. 根据 Center 移出结果决定退豆存盘刷榜或保持已成局不退豆，最后下发响应
        match cancelMatchAnswer {
            Some(answer) if answer.removed => {
                let matchEntryFee = self.room_config.get().match_entry_fee;
                playerState.player.beans += matchEntryFee;
                playerState.matching = false;
                playerState.mark_dirty();
                self.player_service.flush_player(playerState).await;
                self.rank_service
                    .sync_player_ranks(&playerState.player)
                    .await;
                let matchCancelResponse = self.gomoku_proto_manager.build_match_cancel_resp(
                    ErrorCode::ErrOk as i32,
                    playerState.player.beans,
                );
                self.player_service
                    .post_to_client(playerState, &matchCancelResponse);
                self.player_service.post_player_info_sync(playerState);
            }
            Some(answer) => {
                // 已经被成局弹出队列，不可退豆（杜绝“既退豆又开房”竞态）
                playerState.matching = false;
                let matchCancelResponse = self
                    .gomoku_proto_manager
                    .build_match_cancel_resp(answer.code, playerState.player.beans);
                self.player_service
                    .post_to_client(playerState, &matchCancelResponse);
            }
            None => {
                let matchCancelResponse = self.gomoku_proto_manager.build_match_cancel_resp(
                    ErrorCode::ErrServerBusy as i32,
                    playerState.player.beans,
                );
                self.player_service
                    .post_to_client(playerState, &matchCancelResponse);
            }
        }
    }

    /// 处理 Center 下发的匹配成功通知，绑定玩家房间路由并推送客户端
    pub async fn handle_match_success(
        &self,
        playerActor: &mut PlayerActor,
        matchSuccessAsk: GameGomokuMatchSuccessAsk,
    ) -> Result<GameGomokuMatchSuccessAnswer, String> {
        // 1. 更新玩家内存中的匹配标记与活跃房间路由信息
        let Some(playerState) = playerActor.state_mut() else {
            return Ok(GameGomokuMatchSuccessAnswer { ok: false });
        };
        playerState.matching = false;
        playerState.room_id = matchSuccessAsk.room_id;
        playerState.room_node_id = matchSuccessAsk.room_node_id;

        // 2. 构建并下发匹配成功推送给客户端，记录绑定日志
        let matchSuccessPush = self
            .gomoku_proto_manager
            .build_match_success_push(&matchSuccessAsk);
        self.player_service
            .post_to_client(playerState, &matchSuccessPush);
        info!(
            "玩家绑定五子棋房间: playerId={}, roomId={}, roomNode=room{}, myColor={}",
            playerState.player.player_id,
            matchSuccessAsk.room_id,
            matchSuccessAsk.room_node_id,
            matchSuccessAsk.my_color
        );
        Ok(GameGomokuMatchSuccessAnswer { ok: true })
    }
}
