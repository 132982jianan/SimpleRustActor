use crate::client_message::PlayerRequestRegistry;
use crate::modules::session::actor::SessionActor;
use crate::modules::account::AccountService;
use common::di::{Inject, Injectable};
use common::proto::proto::{
    AccountLogoutPush, GameTimeSyncPush, HeartBeatReq, HeartBeatResp, LogoutReason, MsgId,
};
use common::proto::rpc::{
    ActorAnswer, SessionClientMsgAsk, SessionConnectedAsk, SessionDisconnectedAsk,
    SessionKickAnswer, SessionKickAsk, SessionPushAnswer, SessionPushAsk, SessionShutdownAsk,
    SessionSyncGameTimeAsk,
};
use common::time::GameClock;
use tracing::{debug, warn};

/*
 功能：会话核心管理器（负责心跳响应、客户端上行路由、下行推送、顶号踢出与断线停服收敛）。
 */
#[derive(Default, Injectable)]
pub struct SessionManager {
    // 玩家请求注册表：分发 Session 阶段的客户端协议（如心跳与账号登录）
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 账号领域服务：将已登录会话的客户端消息、心跳及断线/停服登出转发给 AccountActor
    #[inject]
    account_service: Inject<AccountService>,
}

impl SessionManager {
    /// 处理客户端心跳保活请求，并转发至已登录账号/角色
    pub async fn handle_heart_beat(
        &self,
        sessionActor: &mut SessionActor,
        _heartBeatReq: HeartBeatReq,
    ) {
        let Some(sessionState) = sessionActor.state() else {
            return;
        };
        sessionState.write_client_message(&HeartBeatResp {
            server_time: GameClock::global().now_millis(),
        });
        if let Some(accountId) = sessionState.account_id.clone() {
            self.account_service
                .post_heartbeat(accountId, sessionState.session_id);
        }
    }

    /// 处理 WS RSA/AES 握手完成后的 SessionActor 初始化
    pub async fn handle_connected(
        &self,
        sessionActor: &mut SessionActor,
        _sessionConnectedAsk: SessionConnectedAsk,
    ) -> Result<ActorAnswer, String> {
        if let Some(sessionState) = sessionActor.state() {
            debug!("SessionActor 创建完成: sessionId={}", sessionState.session_id);
        }
        Ok(ActorAnswer { ok: true })
    }

    /// 处理客户端解密后的上行消息（Session 阶段直接路由，其余转发 AccountActor）
    pub async fn handle_client_msg(
        &self,
        sessionActor: &mut SessionActor,
        sessionClientMsgAsk: SessionClientMsgAsk,
    ) -> Result<ActorAnswer, String> {
        if let Some(sessionHandler) = self
            .request_registry
            .get_session(sessionClientMsgAsk.msg_id)
        {
            sessionHandler
                .dispatch(sessionActor, &sessionClientMsgAsk.body)
                .await;
            return Ok(ActorAnswer { ok: true });
        }

        let Some(sessionState) = sessionActor.state() else {
            return Ok(ActorAnswer { ok: false });
        };
        if let Some(accountId) = sessionState.account_id.clone() {
            self.account_service.post_client_msg(
                accountId,
                sessionState.session_id,
                sessionClientMsgAsk.msg_id,
                sessionClientMsgAsk.body,
            );
            return Ok(ActorAnswer { ok: true });
        }
        warn!(
            "未登录会话发送需要登录的消息: session={}, msgId={}",
            sessionState.session_id, sessionClientMsgAsk.msg_id
        );
        Ok(ActorAnswer { ok: false })
    }

    /// 处理向客户端写入下行 Protobuf 消息
    pub async fn handle_push(
        &self,
        sessionActor: &mut SessionActor,
        sessionPushAsk: SessionPushAsk,
    ) -> Result<SessionPushAnswer, String> {
        let Some(sessionState) = sessionActor.state() else {
            return Ok(SessionPushAnswer { ok: false });
        };
        let Ok(msgId) = MsgId::try_from(sessionPushAsk.msg_id) else {
            return Ok(SessionPushAnswer { ok: false });
        };
        sessionState.write_client_bytes(msgId, sessionPushAsk.body);
        Ok(SessionPushAnswer { ok: true })
    }

    /// 处理 GM 调时广播，向客户端推送最新逻辑时间戳
    pub async fn handle_sync_game_time(
        &self,
        sessionActor: &mut SessionActor,
        _sessionSyncGameTimeAsk: SessionSyncGameTimeAsk,
    ) -> Result<ActorAnswer, String> {
        if let Some(sessionState) = sessionActor.state() {
            sessionState.write_client_message(&GameTimeSyncPush {
                server_time: GameClock::global().now_millis(),
            });
        }
        Ok(ActorAnswer { ok: true })
    }

    /// 处理顶号互踢，下发登出推送并关闭旧连接
    pub async fn handle_kick(
        &self,
        sessionActor: &mut SessionActor,
        sessionKickAsk: SessionKickAsk,
    ) -> Result<SessionKickAnswer, String> {
        if let Some(sessionState) = sessionActor.state_mut() {
            sessionState.account_id = None;
            sessionState.write_client_message(&AccountLogoutPush {
                reason: sessionKickAsk.reason,
                message: sessionKickAsk.message.clone(),
            });
            sessionState.close_transport(sessionKickAsk.message);
        }
        sessionActor.close();
        Ok(SessionKickAnswer { ok: true })
    }

    /// 处理底层 WS 断开或超时，通知 AccountActor 执行登出存盘
    pub async fn handle_disconnected(
        &self,
        sessionActor: &mut SessionActor,
        sessionDisconnectedAsk: SessionDisconnectedAsk,
    ) -> Result<ActorAnswer, String> {
        if let Some(sessionState) = sessionActor.state_mut() {
            if let Some(accountId) = sessionState.account_id.take() {
                let logoutReason = if sessionDisconnectedAsk.reason.contains("timeout") {
                    LogoutReason::LogoutTimeout
                } else {
                    LogoutReason::LogoutNormal
                };
                let _ = self
                    .account_service
                    .call_logout(accountId, sessionState.session_id, logoutReason)
                    .await;
            }
        }
        sessionActor.close();
        Ok(ActorAnswer { ok: true })
    }

    /// 处理优雅停服，广播下线通知、强制存盘并关闭连接
    pub async fn handle_shutdown(
        &self,
        sessionActor: &mut SessionActor,
        sessionShutdownAsk: SessionShutdownAsk,
    ) -> Result<ActorAnswer, String> {
        if let Some(sessionState) = sessionActor.state_mut() {
            sessionState.write_client_message(&AccountLogoutPush {
                reason: LogoutReason::LogoutServerShutdown as i32,
                message: "服务器正在维护停服，您的档案已安全保存".to_string(),
            });
            if let Some(accountId) = sessionState.account_id.take() {
                let _ = self
                    .account_service
                    .call_logout(
                        accountId,
                        sessionState.session_id,
                        LogoutReason::LogoutServerShutdown,
                    )
                    .await;
            }
            sessionState.close_transport(sessionShutdownAsk.reason);
        }
        sessionActor.close();
        Ok(ActorAnswer { ok: true })
    }
}
