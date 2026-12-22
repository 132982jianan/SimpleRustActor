use crate::client_message::PlayerRequestRegistry;
use crate::modules::session::actor::{SessionActor, SessionActorId, SessionActorState};
use crate::modules::session::handler::HeartBeatHandler;
use crate::modules::session::manager::SessionManager;
use crate::net::OutboundWsCmd;
use anyhow::Result;
use async_trait::async_trait;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::proto::proto::{HeartBeatReq, LogoutReason, MsgId};
use common::proto::rpc::{
    SessionClientMsgAsk, SessionConnectedAsk, SessionDisconnectedAsk, SessionKickAsk,
    SessionPushAsk, SessionShutdownAsk, SessionSyncGameTimeAsk,
};
use common::proto::ClientMessage;
use common::service::{Service, ServiceOrder};
use common::time::{GameClock, GameTimeListener};
use std::sync::Arc;
use tokio::sync::mpsc;

/*
 功能：Game 会话管理领域的唯一对外服务入口。
 */
#[derive(Default, Injectable)]
pub struct SessionService {
    // 玩家请求注册表：启动时注册客户端心跳保活协议处理器
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 会话核心管理器：执行心跳处理与连接生命周期管理
    #[inject]
    session_manager: Inject<SessionManager>,
    // 心跳协议处理器：注册至会话阶段请求分发中心
    #[inject]
    heart_beat_handler: Inject<HeartBeatHandler>,
}

struct SessionTimeListener;

#[async_trait]
impl GameTimeListener for SessionTimeListener {
    fn name(&self) -> &'static str {
        "GameSessionTimeListener"
    }

    async fn on_game_time_changed(&self, _newOffsetMillis: i64, _newGameTimeMillis: i64) {
        ActorManager::global()
            .broadcast_proto::<SessionActorId, SessionActorState, _>(SessionSyncGameTimeAsk {});
    }
}

impl SessionService {
    /// 处理客户端心跳保活请求
    pub async fn handle_heart_beat(
        &self,
        sessionActor: &mut SessionActor,
        heartBeatReq: HeartBeatReq,
    ) {
        self.session_manager
            .handle_heart_beat(sessionActor, heartBeatReq)
            .await;
    }

    /// 受理客户端完成加密握手后的上线事件
    pub fn on_session_connected(
        &self,
        sessionId: i64,
        outboundSender: mpsc::UnboundedSender<OutboundWsCmd>,
    ) {
        let initialState = SessionActorState::new(sessionId, outboundSender);
        ActorManager::global().post_proto_with_initial_state::<SessionActorId, SessionActorState, _>(
            SessionActorId(sessionId),
            SessionConnectedAsk {},
            initialState,
        );
    }

    /// 受理客户端上行业务 Protobuf 消息
    pub fn on_client_msg(&self, sessionId: i64, msgId: i32, body: Vec<u8>) {
        ActorManager::global().post_proto::<SessionActorId, SessionActorState, _>(
            SessionActorId(sessionId),
            SessionClientMsgAsk {
                msg_id: msgId,
                body,
            },
        );
    }

    /// 受理客户端连接断开事件
    pub fn on_session_disconnected(&self, sessionId: i64, reason: String) {
        ActorManager::global().post_proto::<SessionActorId, SessionActorState, _>(
            SessionActorId(sessionId),
            SessionDisconnectedAsk { reason },
        );
    }

    /// 向指定客户端会话发送下行响应或推送消息（自动由消息类型推导 MsgId）
    pub fn post_to_client<M: ClientMessage>(&self, sessionId: i64, message: &M) {
        self.post_bytes_to_client(sessionId, M::MSG_ID, message.encode_to_vec());
    }

    /// 向指定客户端会话转发已编码的下行消息字节
    pub fn post_bytes_to_client(&self, sessionId: i64, msgId: MsgId, body: Vec<u8>) {
        ActorManager::global().post_proto::<SessionActorId, SessionActorState, _>(
            SessionActorId(sessionId),
            SessionPushAsk {
                session_id: sessionId,
                msg_id: msgId as i32,
                body,
                account_id: String::new(),
                player_id: 0,
            },
        );
    }

    /// 踢出指定客户端会话并关闭连接
    pub fn kick_session(
        &self,
        sessionId: i64,
        logoutReason: LogoutReason,
        message: impl Into<String>,
    ) {
        ActorManager::global().post_proto::<SessionActorId, SessionActorState, _>(
            SessionActorId(sessionId),
            SessionKickAsk {
                session_id: sessionId,
                reason: logoutReason as i32,
                message: message.into(),
            },
        );
    }

    /// 停服时优雅关闭本节点全部会话
    pub async fn shutdown_all_sessions(&self, reason: impl Into<String>) {
        ActorManager::global()
            .finalize_proto::<SessionActorId, SessionActorState, _>(SessionShutdownAsk {
                reason: reason.into(),
            })
            .await;
    }
}

#[async_trait]
impl Service for SessionService {
    fn name(&self) -> &'static str {
        "SessionService"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }

    async fn on_init(&self) -> Result<()> {
        self.request_registry
            .register_session(self.heart_beat_handler.arc());
        Ok(())
    }

    async fn on_after_init(&self) -> Result<()> {
        GameClock::global().register_listener(Arc::new(SessionTimeListener));
        Ok(())
    }
}
