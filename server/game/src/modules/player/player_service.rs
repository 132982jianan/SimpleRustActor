use crate::client_message::PlayerRequestRegistry;
use crate::modules::player::actor::{PlayerActorId, PlayerActorState};
use crate::modules::player::handler::PlayerLoginHandler;
use crate::modules::session::SessionService;
use anyhow::Result;
use async_trait::async_trait;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::proto::proto::{LogoutReason, MsgId, PlayerInfoPush};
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
 功能：Game 玩家领域的唯一对外服务入口，统一封装客户端下行发包与跨模块 Actor 投递。
 */
#[derive(Default, Injectable)]
pub struct PlayerService {
    // 玩家请求注册表：启动时注册选服进入游戏协议处理器
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 会话领域服务：通过当前绑定的 sessionId 向客户端发送下行响应或推送
    #[inject]
    session_service: Inject<SessionService>,
    // 角色登录协议处理器：注册至账号阶段请求分发中心
    #[inject]
    player_login_handler: Inject<PlayerLoginHandler>,
}

struct PlayerDayTimeListener;

#[async_trait]
impl GameTimeListener for PlayerDayTimeListener {
    fn name(&self) -> &'static str {
        "GamePlayerDayTimeListener"
    }

    async fn on_game_time_changed(&self, _new_offset_millis: i64, _new_game_time_millis: i64) {
        ActorManager::global()
            .broadcast_proto::<PlayerActorId, PlayerActorState, _>(PlayerCheckDayAsk {});
    }
}

impl PlayerService {
    /// 将业务响应或推送发送给玩家当前绑定的客户端连接（自动由消息类型推导 MsgId）
    pub fn post_to_client<M: ClientMessage>(&self, player: &PlayerActorState, message: &M) {
        self.session_service
            .post_to_client(player.session_id, message);
    }

    /// 将已编码的跨节点消息按原协议号转发给客户端
    pub fn post_bytes_to_client(&self, player: &PlayerActorState, msg_id: MsgId, body: Vec<u8>) {
        self.session_service
            .post_bytes_to_client(player.session_id, msg_id, body);
    }

    /// 向当前客户端推送最新的玩家资料与资产（MsgPlayerInfoPush）
    pub fn post_player_info_sync(&self, player: &PlayerActorState) {
        self.post_to_client(
            player,
            &PlayerInfoPush {
                player: Some(player.player.to_brief(true)),
            },
        );
    }

    pub async fn login_player(
        &self,
        player_id: i64,
        account_id: String,
        login_name: String,
        session_id: i64,
        sector_id: i32,
    ) -> bool {
        ActorManager::global()
            .call_proto::<PlayerActorId, PlayerActorState, _, ActorAnswer>(
                PlayerActorId(player_id),
                PlayerLoginAsk {
                    account_id,
                    login_name,
                    session_id,
                    sector_id,
                },
            )
            .await
            .map(|a| a.ok)
            .unwrap_or(false)
    }

    pub async fn logout_player(
        &self,
        player_id: i64,
        session_id: i64,
        reason: LogoutReason,
    ) -> bool {
        ActorManager::global()
            .call_proto::<PlayerActorId, PlayerActorState, _, ActorAnswer>(
                PlayerActorId(player_id),
                PlayerLogoutAsk {
                    session_id,
                    reason: reason as i32,
                },
            )
            .await
            .map(|a| a.ok)
            .unwrap_or(false)
    }

    pub fn post_client_msg(&self, player_id: i64, session_id: i64, msg_id: i32, body: Vec<u8>) {
        ActorManager::global().post_proto::<PlayerActorId, PlayerActorState, _>(
            PlayerActorId(player_id),
            PlayerClientMsgAsk {
                session_id,
                msg_id,
                body,
            },
        );
    }

    pub fn post_heartbeat(&self, player_id: i64) {
        ActorManager::global().post_proto::<PlayerActorId, PlayerActorState, _>(
            PlayerActorId(player_id),
            PlayerHeartbeatAsk {},
        );
    }

    pub async fn push_to_player(&self, ask: GamePushPlayerAsk) -> Option<GamePushPlayerAnswer> {
        let id = PlayerActorId(ask.player_id);
        ActorManager::global()
            .call_proto::<PlayerActorId, PlayerActorState, _, _>(id, ask)
            .await
    }

    pub async fn notify_gomoku_match_success(
        &self,
        ask: GameGomokuMatchSuccessAsk,
    ) -> Option<GameGomokuMatchSuccessAnswer> {
        let id = PlayerActorId(ask.player_id);
        ActorManager::global()
            .call_proto::<PlayerActorId, PlayerActorState, _, _>(id, ask)
            .await
    }

    pub async fn notify_gomoku_game_settle(
        &self,
        ask: GameGomokuSettleAsk,
    ) -> Option<GameGomokuSettleAnswer> {
        let id = PlayerActorId(ask.player_id);
        ActorManager::global()
            .call_proto::<PlayerActorId, PlayerActorState, _, _>(id, ask)
            .await
    }
}

#[async_trait]
impl Service for PlayerService {
    fn name(&self) -> &'static str {
        "PlayerService"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }

    async fn on_init(&self) -> Result<()> {
        self.request_registry
            .register_account(self.player_login_handler.arc());
        Ok(())
    }

    async fn on_after_init(&self) -> Result<()> {
        GameClock::global().register_listener(Arc::new(PlayerDayTimeListener));
        tokio::spawn(async {
            let mut interval = tokio::time::interval(Duration::from_secs(300));
            interval.tick().await;
            loop {
                interval.tick().await;
                ActorManager::global()
                    .broadcast_proto::<PlayerActorId, PlayerActorState, _>(PlayerSaveProfileAsk {});
            }
        });
        Ok(())
    }
}
