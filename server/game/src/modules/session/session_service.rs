use crate::modules::session::actor::{SessionActor, SessionActorId, SessionActorState};
use crate::modules::session::manager::SessionManager;
use crate::net::OutboundWsCmd;
use anyhow::Result;
use async_trait::async_trait;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::proto::proto::{AccountLoginReq, HeartBeatReq, MsgId};
use common::proto::rpc::{
    ActorAnswer, SessionClientMsgAsk, SessionConnectedAsk, SessionDisconnectedAsk,
    SessionKickAnswer, SessionKickAsk, SessionPushAnswer, SessionPushAsk, SessionShutdownAsk,
    SessionSyncGameTimeAsk,
};
use common::proto::ClientMessage;
use common::service::{Service, ServiceOrder};
use common::time::{GameClock, GameTimeListener};
use std::sync::Arc;
use tokio::sync::mpsc;

/*
 功能：Game 会话管理领域的唯一对外服务入口（对齐 SimpleKtActor SessionService）。
 */
#[derive(Default, Injectable)]
pub struct SessionService {
    // 组合式 Actor 管理器：向指定 sessionId 的 SessionActor 派发连接、上行消息、下行推送、踢人、断线与停服消息
    #[inject]
    actor_manager: Inject<ActorManager>,
    // 会话核心管理器：执行账号登录校验、心跳、上行路由与连接生命周期管理
    #[inject]
    session_manager: Inject<SessionManager>,
}

struct SessionTimeListener {
    actor_manager: Arc<ActorManager>,
}

#[async_trait]
impl GameTimeListener for SessionTimeListener {
    async fn on_game_time_changed(&self, _newOffsetMillis: i64, _newGameTimeMillis: i64) {
        self.actor_manager
            .broadcast_proto::<SessionActorId, SessionActorState, _>(SessionSyncGameTimeAsk {});
    }
}

impl SessionService {
    /******************* 跨 Actor 投递与调用接口 *******************/

    /// 投递客户端完成加密握手后的上线事件至 SessionActor
    pub fn post_session_actor_connected(
        &self,
        sessionId: i64,
        outboundSender: mpsc::UnboundedSender<OutboundWsCmd>,
    ) {
        let initialState = SessionActorState::new(sessionId, outboundSender);
        self.actor_manager
            .post_proto_with_initial_state::<SessionActorId, SessionActorState, _>(
                SessionActorId::new(sessionId),
                SessionConnectedAsk {},
                initialState,
            );
    }

    /// 投递客户端上行业务 Protobuf 消息至对应 SessionActor
    pub fn post_session_actor_client_msg(
        &self,
        sessionId: i64,
        sessionClientMessageAsk: SessionClientMsgAsk,
    ) {
        self.actor_manager.post_proto::<SessionActorId, SessionActorState, _>(
            SessionActorId::new(sessionId),
            sessionClientMessageAsk,
        );
    }

    /// 投递连接断开事件至对应 SessionActor
    pub fn post_session_actor_disconnected(&self, sessionId: i64, disconnectReason: String) {
        self.actor_manager.post_proto::<SessionActorId, SessionActorState, _>(
            SessionActorId::new(sessionId),
            SessionDisconnectedAsk {
                reason: disconnectReason,
            },
        );
    }

    /// 直接透传 SessionPushAsk Protobuf 向指定 SessionActor 推送下行消息
    pub fn post_session_actor_push(&self, sessionPushAsk: SessionPushAsk) -> SessionPushAnswer {
        let targetSessionId = sessionPushAsk.session_id;
        self.actor_manager.post_proto::<SessionActorId, SessionActorState, _>(
            SessionActorId::new(targetSessionId),
            sessionPushAsk,
        );
        SessionPushAnswer { ok: true }
    }

    /// 便捷封装：向指定 SessionActor 推送强类型客户端下行响应或推送消息
    pub fn post_session_actor_client_message<M: ClientMessage>(
        &self,
        sessionId: i64,
        accountId: String,
        playerId: i64,
        message: &M,
    ) {
        // 1. 序列化强类型客户端协议并投递至目标 SessionActor 下行推送队列
        self.post_session_actor_push(SessionPushAsk {
            session_id: sessionId,
            msg_id: M::MSG_ID as i32,
            body: message.encode_to_vec(),
            account_id: accountId,
            player_id: playerId,
        });
    }

    /// 便捷封装：向指定 SessionActor 转发已编码的下行消息字节
    pub fn post_session_actor_client_bytes(
        &self,
        sessionId: i64,
        accountId: String,
        playerId: i64,
        messageId: MsgId,
        bodyBytes: Vec<u8>,
    ) {
        // 1. 封装原始协议号与载荷字节并投递至目标 SessionActor 下行推送队列
        self.post_session_actor_push(SessionPushAsk {
            session_id: sessionId,
            msg_id: messageId as i32,
            body: bodyBytes,
            account_id: accountId,
            player_id: playerId,
        });
    }

    /// 直接透传 SessionKickAsk Protobuf 踢出指定 SessionActor 并关闭连接
    pub fn post_session_actor_kick(&self, sessionKickAsk: SessionKickAsk) {
        let targetSessionId = sessionKickAsk.session_id;
        self.actor_manager.post_proto::<SessionActorId, SessionActorState, _>(
            SessionActorId::new(targetSessionId),
            sessionKickAsk,
        );
    }

    /// 向本节点全部在线 SessionActor 广播同步最新逻辑时间
    pub fn post_all_session_actor_sync_game_time(&self) {
        self.actor_manager
            .broadcast_proto::<SessionActorId, SessionActorState, _>(SessionSyncGameTimeAsk {});
    }

    /// 停服时以 Protobuf 广播优雅关闭本节点全部 SessionActor
    pub async fn call_all_session_actor_shutdown(&self, shutdownReason: impl Into<String>) {
        self.actor_manager
            .finalize_proto::<SessionActorId, SessionActorState, _>(SessionShutdownAsk {
                reason: shutdownReason.into(),
            })
            .await;
    }

    /******************* SessionActor 邮箱内处理入口 *******************/

    /// 校验账号登录并建立当前 Game 会话的账号绑定
    pub async fn handle_account_login(
        &self,
        sessionActor: &mut SessionActor,
        accountLoginRequest: AccountLoginReq,
    ) {
        self.session_manager
            .handle_account_login(sessionActor, accountLoginRequest)
            .await;
    }

    /// 处理客户端心跳保活请求
    pub async fn handle_heart_beat(
        &self,
        sessionActor: &mut SessionActor,
        heartBeatRequest: HeartBeatReq,
    ) {
        self.session_manager
            .handle_heart_beat(sessionActor, heartBeatRequest)
            .await;
    }

    /// 处理 WebSocket 握手完成后 SessionActor 上线
    pub async fn handle_connected(
        &self,
        sessionActor: &mut SessionActor,
        sessionConnectedAsk: SessionConnectedAsk,
    ) -> Result<ActorAnswer, String> {
        self.session_manager
            .handle_connected(sessionActor, sessionConnectedAsk)
            .await
    }

    /// 在 SessionActor 邮箱内分发客户端上行业务消息
    pub async fn handle_client_msg(
        &self,
        sessionActor: &mut SessionActor,
        sessionClientMessageAsk: SessionClientMsgAsk,
    ) -> Result<ActorAnswer, String> {
        self.session_manager
            .handle_client_msg(sessionActor, sessionClientMessageAsk)
            .await
    }

    /// 在 SessionActor 邮箱内写出下行推送消息并同步会话标识
    pub async fn handle_push(
        &self,
        sessionActor: &mut SessionActor,
        sessionPushAsk: SessionPushAsk,
    ) -> Result<SessionPushAnswer, String> {
        self.session_manager
            .handle_push(sessionActor, sessionPushAsk)
            .await
    }

    /// 在 SessionActor 邮箱内向客户端推送最新逻辑时间
    pub async fn handle_sync_game_time(
        &self,
        sessionActor: &mut SessionActor,
        sessionSyncGameTimeAsk: SessionSyncGameTimeAsk,
    ) -> Result<ActorAnswer, String> {
        self.session_manager
            .handle_sync_game_time(sessionActor, sessionSyncGameTimeAsk)
            .await
    }

    /// 在 SessionActor 邮箱内踢出连接并关闭会话 Actor
    pub async fn handle_kick(
        &self,
        sessionActor: &mut SessionActor,
        sessionKickAsk: SessionKickAsk,
    ) -> Result<SessionKickAnswer, String> {
        self.session_manager
            .handle_kick(sessionActor, sessionKickAsk)
            .await
    }

    /// 在 SessionActor 邮箱内处理连接断开并通知 AccountActor 释放账号
    pub async fn handle_disconnected(
        &self,
        sessionActor: &mut SessionActor,
        sessionDisconnectedAsk: SessionDisconnectedAsk,
    ) -> Result<ActorAnswer, String> {
        self.session_manager
            .handle_disconnected(sessionActor, sessionDisconnectedAsk)
            .await
    }

    /// 在 SessionActor 邮箱内处理停服通知并关闭连接
    pub async fn handle_shutdown(
        &self,
        sessionActor: &mut SessionActor,
        sessionShutdownAsk: SessionShutdownAsk,
    ) -> Result<ActorAnswer, String> {
        self.session_manager
            .handle_shutdown(sessionActor, sessionShutdownAsk)
            .await
    }
}

#[async_trait]
impl Service for SessionService {
    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }

    async fn on_after_init(&self) -> Result<()> {
        let actorManagerForListener = self.actor_manager.arc();
        GameClock::global().register_listener(Arc::new(SessionTimeListener {
            actor_manager: actorManagerForListener,
        }));
        Ok(())
    }
}
