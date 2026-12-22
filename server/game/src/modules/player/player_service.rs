use crate::modules::player::actor::{PlayerActor, PlayerActorId, PlayerActorState};
use crate::modules::player::manager::PlayerManager;
use crate::modules::session::SessionService;
use anyhow::Result;
use async_trait::async_trait;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::proto::proto::{MsgId, PlayerInfoPush};
use common::proto::rpc::{
    ActorAnswer, GameGomokuMatchSuccessAnswer, GameGomokuMatchSuccessAsk, GameGomokuSettleAnswer,
    GameGomokuSettleAsk, GamePushPlayerAnswer, GamePushPlayerAsk, PlayerCheckDayAsk,
    PlayerClientMsgAsk, PlayerHeartbeatAsk, PlayerLoginAsk, PlayerLogoutAsk, PlayerSaveProfileAsk,
};
use common::proto::ClientMessage;
use common::service::{Service, ServiceOrder};
use common::time::{GameClock, GameTimeListener};
use std::sync::Arc;
use std::time::Duration;

/*
 功能：Game 玩家领域的唯一对外服务入口，全部跨 Actor 调用使用清晰明确的 call/post PlayerActor 命名（对齐 SimpleKtActor PlayerService）。
 */
#[derive(Default, Injectable)]
pub struct PlayerService {
    // 组合式 Actor 管理器：向指定 playerId 的 PlayerActor 派发登录、登出、业务协议、推送、匹配、结算与定时存盘消息
    #[inject]
    actor_manager: Inject<ActorManager>,
    // 会话领域服务：通过当前绑定的 sessionId 向客户端发送下行响应或推送
    #[inject]
    session_service: Inject<SessionService>,
    // 玩家核心管理器：执行角色建档加载、协议分发、跨天刷新、定时存盘与登出清理
    #[inject]
    player_manager: Inject<PlayerManager>,
}

struct PlayerDayTimeListener {
    actor_manager: Arc<ActorManager>,
}

#[async_trait]
impl GameTimeListener for PlayerDayTimeListener {
    async fn on_game_time_changed(&self, _newOffsetMillis: i64, _newGameTimeMillis: i64) {
        self.actor_manager
            .broadcast_proto::<PlayerActorId, PlayerActorState, _>(PlayerCheckDayAsk {});
    }
}

impl PlayerService {
    /******************* 跨 Actor 投递与调用接口 *******************/

    /// 调用 PlayerActor 执行玩家上线登录与自动重连初始化
    pub async fn call_player_actor_login(
        &self,
        playerId: i64,
        playerLoginAsk: PlayerLoginAsk,
    ) -> ActorAnswer {
        self.actor_manager
            .call_proto::<PlayerActorId, PlayerActorState, _, ActorAnswer>(
                PlayerActorId::new(playerId),
                playerLoginAsk,
            )
            .await
            .unwrap_or(ActorAnswer { ok: false })
    }

    /// 调用 PlayerActor 执行玩家登出下线、退队退款与强制落盘
    pub async fn call_player_actor_logout(
        &self,
        playerId: i64,
        playerLogoutAsk: PlayerLogoutAsk,
    ) -> ActorAnswer {
        self.actor_manager
            .call_proto::<PlayerActorId, PlayerActorState, _, ActorAnswer>(
                PlayerActorId::new(playerId),
                playerLogoutAsk,
            )
            .await
            .unwrap_or(ActorAnswer { ok: false })
    }

    /// 异步投递客户端上行消息至 PlayerActor
    pub fn post_player_actor_client_msg(
        &self,
        playerId: i64,
        playerClientMessageAsk: PlayerClientMsgAsk,
    ) -> bool {
        self.actor_manager.post_proto::<PlayerActorId, PlayerActorState, _>(
            PlayerActorId::new(playerId),
            playerClientMessageAsk,
        );
        true
    }

    /// 异步投递玩家心跳至 PlayerActor
    pub fn post_player_actor_heartbeat(&self, playerId: i64) -> bool {
        self.actor_manager.post_proto::<PlayerActorId, PlayerActorState, _>(
            PlayerActorId::new(playerId),
            PlayerHeartbeatAsk {},
        );
        true
    }

    /// 向指定在线 PlayerActor 投递下行客户端推送消息
    pub async fn call_player_actor_push(
        &self,
        gamePushPlayerAsk: GamePushPlayerAsk,
    ) -> GamePushPlayerAnswer {
        let playerActorId = PlayerActorId::new(gamePushPlayerAsk.player_id);
        self.actor_manager
            .call_proto::<PlayerActorId, PlayerActorState, _, _>(playerActorId, gamePushPlayerAsk)
            .await
            .unwrap_or(GamePushPlayerAnswer { ok: false })
    }

    /// 通知在线 PlayerActor 五子棋匹配成功并绑定房间
    pub async fn call_player_actor_gomoku_match_success(
        &self,
        gameGomokuMatchSuccessAsk: GameGomokuMatchSuccessAsk,
    ) -> GameGomokuMatchSuccessAnswer {
        let playerActorId = PlayerActorId::new(gameGomokuMatchSuccessAsk.player_id);
        self.actor_manager
            .call_proto::<PlayerActorId, PlayerActorState, _, _>(
                playerActorId,
                gameGomokuMatchSuccessAsk,
            )
            .await
            .unwrap_or(GameGomokuMatchSuccessAnswer { ok: false })
    }

    /// 尝试调用在线 PlayerActor 执行五子棋对局终局结算（不在线时返回 None 交由离线兜底）
    pub async fn call_player_actor_gomoku_game_settle(
        &self,
        gameGomokuSettleAsk: GameGomokuSettleAsk,
    ) -> Option<GameGomokuSettleAnswer> {
        let playerActorId = PlayerActorId::new(gameGomokuSettleAsk.player_id);
        self.actor_manager
            .call_proto::<PlayerActorId, PlayerActorState, _, _>(
                playerActorId,
                gameGomokuSettleAsk,
            )
            .await
    }

    /// 广播唤醒本节点全部在线 PlayerActor 检查业务日变化
    pub fn post_all_player_actor_check_day(&self) {
        self.actor_manager
            .broadcast_proto::<PlayerActorId, PlayerActorState, _>(PlayerCheckDayAsk {});
    }

    /// 广播唤醒本节点全部在线 PlayerActor 执行脏数据定时落盘
    pub fn post_all_player_actor_save_profile(&self) {
        self.actor_manager
            .broadcast_proto::<PlayerActorId, PlayerActorState, _>(PlayerSaveProfileAsk {});
    }

    /******************* 下行发包辅助接口 *******************/

    /// 将业务响应或推送经由 SessionActor 发送给玩家当前绑定的客户端连接（自动由消息类型推导 MsgId）
    pub fn post_to_client<M: ClientMessage>(&self, playerState: &PlayerActorState, message: &M) {
        self.session_service.post_session_actor_client_message(
            playerState.session_id,
            playerState.player.account_id.clone(),
            playerState.player.player_id,
            message,
        );
    }

    /// 将已编码的跨节点消息按原协议号经由 SessionActor 转发给客户端
    pub fn post_bytes_to_client(
        &self,
        playerState: &PlayerActorState,
        messageId: MsgId,
        bodyBytes: Vec<u8>,
    ) {
        // 1. 透传已编码的协议号与载荷字节至目标 SessionActor 下发客户端
        self.session_service.post_session_actor_client_bytes(
            playerState.session_id,
            playerState.player.account_id.clone(),
            playerState.player.player_id,
            messageId,
            bodyBytes,
        );
    }

    /// 向当前客户端推送最新的玩家资料与资产（MsgPlayerInfoPush）
    pub fn post_player_info_sync(&self, playerState: &PlayerActorState) {
        self.post_to_client(
            playerState,
            &PlayerInfoPush {
                player: Some(playerState.player.to_brief(true)),
            },
        );
    }

    /// 将玩家内存主档立即落盘至 MongoDB（供商城、匹配与结算等跨模块业务在关键资产变更后调用）
    pub async fn flush_player(&self, playerState: &mut PlayerActorState) {
        self.player_manager.flush_player(playerState).await;
    }

    /******************* PlayerActor 邮箱内处理入口 *******************/

    /// 在 PlayerActor 邮箱内执行角色加载/建档、事件同步与未结束五子棋房间自动重连
    pub async fn handle_login(
        &self,
        playerActor: &mut PlayerActor,
        playerLoginAsk: PlayerLoginAsk,
        spawning: bool,
    ) -> Result<ActorAnswer, String> {
        self.player_manager
            .handle_login(playerActor, playerLoginAsk, spawning)
            .await
    }

    /// 在 PlayerActor 邮箱内分发客户端上行业务请求
    pub async fn handle_client_msg(
        &self,
        playerActor: &mut PlayerActor,
        playerClientMessageAsk: PlayerClientMsgAsk,
    ) -> Result<ActorAnswer, String> {
        self.player_manager
            .handle_client_msg(playerActor, playerClientMessageAsk)
            .await
    }

    /// 在 PlayerActor 邮箱内转发 Center/Room 下行客户端推送消息
    pub async fn handle_push(
        &self,
        playerActor: &mut PlayerActor,
        gamePushPlayerAsk: GamePushPlayerAsk,
    ) -> Result<GamePushPlayerAnswer, String> {
        self.player_manager
            .handle_push(playerActor, gamePushPlayerAsk)
            .await
    }

    /// 在 PlayerActor 邮箱内处理客户端心跳并驱动跨天检测
    pub async fn handle_heartbeat(
        &self,
        playerActor: &mut PlayerActor,
        playerHeartbeatAsk: PlayerHeartbeatAsk,
    ) -> Result<ActorAnswer, String> {
        self.player_manager
            .handle_heartbeat(playerActor, playerHeartbeatAsk)
            .await
    }

    /// 在 PlayerActor 邮箱内检查业务日期变化并刷新商城货架
    pub async fn handle_check_day(
        &self,
        playerActor: &mut PlayerActor,
        playerCheckDayAsk: PlayerCheckDayAsk,
    ) -> Result<ActorAnswer, String> {
        self.player_manager
            .handle_check_day(playerActor, playerCheckDayAsk)
            .await
    }

    /// 在 PlayerActor 邮箱内执行脏标记定时存盘
    pub async fn handle_save_profile(
        &self,
        playerActor: &mut PlayerActor,
        playerSaveProfileAsk: PlayerSaveProfileAsk,
    ) -> Result<ActorAnswer, String> {
        self.player_manager
            .handle_save_profile(playerActor, playerSaveProfileAsk)
            .await
    }

    /// 在 PlayerActor 邮箱内执行玩家登出、退队退款、离线通知与强制落盘
    pub async fn handle_logout(
        &self,
        playerActor: &mut PlayerActor,
        playerLogoutAsk: PlayerLogoutAsk,
    ) -> Result<ActorAnswer, String> {
        self.player_manager
            .handle_logout(playerActor, playerLogoutAsk)
            .await
    }
}

#[async_trait]
impl Service for PlayerService {
    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }

    async fn on_after_init(&self) -> Result<()> {
        let actorManagerForListener = self.actor_manager.arc();
        GameClock::global().register_listener(Arc::new(PlayerDayTimeListener {
            actor_manager: actorManagerForListener,
        }));
        let actorManagerForSaveTask = self.actor_manager.arc();
        tokio::spawn(async move {
            let mut saveInterval = tokio::time::interval(Duration::from_secs(300));
            saveInterval.tick().await;
            loop {
                saveInterval.tick().await;
                actorManagerForSaveTask
                    .broadcast_proto::<PlayerActorId, PlayerActorState, _>(PlayerSaveProfileAsk {});
            }
        });
        Ok(())
    }
}
