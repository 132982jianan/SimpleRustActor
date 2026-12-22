use crate::client_message::PlayerRequestRegistry;
use crate::modules::account::AccountService;
use crate::modules::player::PlayerService;
use crate::modules::session::actor::SessionActor;
use common::di::{Inject, Injectable};
use common::proto::proto::{
    AccountFailPush, AccountLoginReq, AccountLogoutPush, ErrorCode, GameTimeSyncPush, HeartBeatReq,
    HeartBeatResp, LoginType, LogoutReason, MsgId,
};
use common::proto::rpc::{
    AccountClientMsgAsk, AccountLoginAsk, AccountLogoutAsk, ActorAnswer, PlayerClientMsgAsk,
    SessionClientMsgAsk, SessionConnectedAsk, SessionDisconnectedAsk, SessionKickAnswer,
    SessionKickAsk, SessionPushAnswer, SessionPushAsk, SessionShutdownAsk, SessionSyncGameTimeAsk,
};
use common::time::GameClock;
use tracing::{debug, info, warn};

/*
 功能：会话核心管理器（对齐 SimpleKtActor SessionRouteManager，负责心跳、账号登录校验与会话路由）。
 */
#[derive(Default, Injectable)]
pub struct SessionManager {
    // 玩家请求注册表：分发 Session 阶段的客户端协议（心跳与账号登录）
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 账号领域服务：用于调用本机 AccountActor 登录占位、选服阶段协议路由、心跳兜底与登出清理
    #[inject]
    account_service: Inject<AccountService>,
    // 玩家领域服务：角色已登录后直接投递玩法上行消息与心跳至 PlayerActor，避免经过 AccountActor 中转
    #[inject]
    player_service: Inject<PlayerService>,
}

impl SessionManager {
    /// 校验账号登录并建立当前 Game 会话的账号绑定（对齐 KT SessionRouteManager.handleAccountLogin）
    pub async fn handle_account_login(
        &self,
        sessionActor: &mut SessionActor,
        accountLoginRequest: AccountLoginReq,
    ) {
        // 1. 校验登录名长度、登录类型及当前会话是否已重复登录
        let Some(sessionState) = sessionActor.state() else {
            return;
        };
        let sessionId = sessionState.session_id;
        let alreadyLoggedIn = sessionState.account_id.is_some();

        let trimmedLoginName = accountLoginRequest.login_name.trim().to_string();
        if trimmedLoginName.is_empty() || trimmedLoginName.chars().count() > 32 {
            self.send_account_fail(
                sessionActor,
                ErrorCode::LoginInvalidAccount,
                "账号名长度需在 1~32 个字符之间",
            );
            return;
        }

        let resolvedLoginType =
            match LoginType::try_from(accountLoginRequest.login_type).unwrap_or(LoginType::LoginUnknown)
            {
                LoginType::LoginUnknown => LoginType::LoginDebug,
                validLoginType => validLoginType,
            };
        let accountId = format!("{}_{}", resolvedLoginType.as_str_name(), trimmedLoginName);

        if alreadyLoggedIn {
            self.send_account_fail(sessionActor, ErrorCode::LoginAlreadyLogin, "当前连接已登录");
            return;
        }

        // 2. 同步调用 AccountActor 执行账号原子占位与跨服互踢校验
        let accountLoginAnswer = self
            .account_service
            .call_account_actor_login(AccountLoginAsk {
                account_id: accountId.clone(),
                login_name: trimmedLoginName,
                session_id: sessionId,
            })
            .await;

        // 3. 登录失败下发错误推送，成功则将 accountId 绑定至当前会话状态
        if !accountLoginAnswer.ok {
            let errorCode = match ErrorCode::try_from(accountLoginAnswer.error_code) {
                Ok(ErrorCode::ErrOk) | Err(_) => ErrorCode::ErrUnknown,
                Ok(specificErrorCode) => specificErrorCode,
            };
            let errorMessage = if accountLoginAnswer.message.trim().is_empty() {
                "账号登录失败".to_string()
            } else {
                accountLoginAnswer.message
            };
            self.send_account_fail(sessionActor, errorCode, errorMessage);
            return;
        }

        if let Some(sessionState) = sessionActor.state_mut() {
            sessionState.account_id = Some(accountId.clone());
        }
        info!(
            "Game 账号登录成功: sessionId={}, accountId={}",
            sessionId, accountId
        );
    }

    /// 处理客户端心跳保活请求，已进入角色时直投 PlayerActor，未选服前兜底经 AccountActor 转发
    pub async fn handle_heart_beat(
        &self,
        sessionActor: &mut SessionActor,
        _heartBeatRequest: HeartBeatReq,
    ) {
        // 1. 立即回发当前逻辑时间戳心跳响应给客户端
        let Some(sessionState) = sessionActor.state() else {
            return;
        };
        sessionState.write_client_message(&HeartBeatResp {
            server_time: GameClock::global().now_millis(),
        });

        // 2. 已进入角色时直接投递 PlayerActor 驱动跨天检查，否则在已登录账号时兜底走 AccountActor
        if let Some(playerId) = sessionState.player_id {
            self.player_service.post_player_actor_heartbeat(playerId);
        } else if let Some(accountId) = sessionState.account_id.clone() {
            self.account_service
                .post_account_actor_heartbeat(accountId, sessionState.session_id);
        }
    }

    /// 处理 WebSocket RSA/AES 握手完成后的 SessionActor 初始化
    pub async fn handle_connected(
        &self,
        sessionActor: &mut SessionActor,
        _sessionConnectedAsk: SessionConnectedAsk,
    ) -> Result<ActorAnswer, String> {
        if let Some(sessionState) = sessionActor.state() {
            debug!("SessionActor 上线: sessionId={}", sessionState.session_id);
        }
        Ok(ActorAnswer { ok: true })
    }

    /// 处理客户端解密后的上行消息（Session 阶段直接路由；Account 阶段转 AccountActor；已登录角色的玩法协议直投 PlayerActor）
    pub async fn handle_client_msg(
        &self,
        sessionActor: &mut SessionActor,
        sessionClientMessageAsk: SessionClientMsgAsk,
    ) -> Result<ActorAnswer, String> {
        // 1. 优先匹配 Session 阶段协议处理器（心跳与账号登录）
        if let Some(sessionHandler) = self
            .request_registry
            .get_session(sessionClientMessageAsk.msg_id)
        {
            if !sessionHandler
                .dispatch(sessionActor, &sessionClientMessageAsk.body)
                .await
            {
                self.send_account_fail(
                    sessionActor,
                    ErrorCode::LoginInvalidAccount,
                    "登录请求格式非法",
                );
            }
            return Ok(ActorAnswer { ok: true });
        }

        // 2. 校验当前会话已完成账号登录，未登录则拒绝并推送提示
        let Some(sessionState) = sessionActor.state() else {
            return Ok(ActorAnswer { ok: false });
        };
        let sessionId = sessionState.session_id;
        let playerId = sessionState.player_id;
        let Some(accountId) = sessionState.account_id.clone() else {
            warn!(
                "未登录会话发送业务消息被忽略: sessionId={}, msgId={}",
                sessionId, sessionClientMessageAsk.msg_id
            );
            self.send_account_fail(sessionActor, ErrorCode::ErrNotLoggedIn, "请先完成账号登录");
            return Ok(ActorAnswer { ok: true });
        };

        // 3. 账号选服阶段协议（区服列表、选服进入游戏）投递至 AccountActor 串行处理
        if self
            .request_registry
            .get_account(sessionClientMessageAsk.msg_id)
            .is_some()
        {
            if sessionClientMessageAsk.msg_id == MsgId::MsgPlayerLoginReq as i32 {
                if let Some(mutableState) = sessionActor.state_mut() {
                    mutableState.player_id = None;
                }
            }
            self.account_service
                .post_account_actor_client_msg(AccountClientMsgAsk {
                    account_id: accountId,
                    session_id: sessionId,
                    msg_id: sessionClientMessageAsk.msg_id,
                    body: sessionClientMessageAsk.body,
                });
            return Ok(ActorAnswer { ok: true });
        }

        // 4. 已登录角色的玩法上行消息直接投递 PlayerActor（省去 AccountActor 中转）
        if let Some(activePlayerId) = playerId {
            self.player_service.post_player_actor_client_msg(
                activePlayerId,
                PlayerClientMsgAsk {
                    session_id: sessionId,
                    msg_id: sessionClientMessageAsk.msg_id,
                    body: sessionClientMessageAsk.body,
                },
            );
            return Ok(ActorAnswer { ok: true });
        }

        // 5. 选服登录响应尚未回传 SessionActor 时的极短并发窗口兜底经 AccountActor 排队保序
        self.account_service
            .post_account_actor_client_msg(AccountClientMsgAsk {
                account_id: accountId,
                session_id: sessionId,
                msg_id: sessionClientMessageAsk.msg_id,
                body: sessionClientMessageAsk.body,
            });
        Ok(ActorAnswer { ok: true })
    }

    /// 处理来自 AccountActor 或 PlayerActor 的下行推送，同步会话账号/角色标识并写出 WebSocket 消息
    pub async fn handle_push(
        &self,
        sessionActor: &mut SessionActor,
        sessionPushAsk: SessionPushAsk,
    ) -> Result<SessionPushAnswer, String> {
        // 1. 同步更新会话上的账号与角色标识元数据
        let Some(sessionState) = sessionActor.state_mut() else {
            return Ok(SessionPushAnswer { ok: false });
        };
        if !sessionPushAsk.account_id.trim().is_empty() {
            sessionState.account_id = Some(sessionPushAsk.account_id);
        }
        if sessionPushAsk.player_id > 0 {
            sessionState.player_id = Some(sessionPushAsk.player_id);
        }
        // 2. 校验协议号并将下行字节写出到 WebSocket 连接
        let Ok(messageId) = MsgId::try_from(sessionPushAsk.msg_id) else {
            return Ok(SessionPushAnswer { ok: false });
        };
        sessionState.write_client_bytes(messageId, sessionPushAsk.body);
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

    /// 执行踢出会话逻辑，下发登出原因并关闭底层 WebSocket 与 SessionActor
    pub async fn handle_kick(
        &self,
        sessionActor: &mut SessionActor,
        sessionKickAsk: SessionKickAsk,
    ) -> Result<SessionKickAnswer, String> {
        let logoutReason =
            LogoutReason::try_from(sessionKickAsk.reason).unwrap_or(LogoutReason::LogoutOtherLogin);
        self.kick_connected_client(sessionActor, logoutReason, sessionKickAsk.message);
        Ok(SessionKickAnswer { ok: true })
    }

    /// 处理底层 WebSocket 断开或超时：非被踢且已登录时通知 AccountActor 释放账号占位并关闭 SessionActor
    pub async fn handle_disconnected(
        &self,
        sessionActor: &mut SessionActor,
        sessionDisconnectedAsk: SessionDisconnectedAsk,
    ) -> Result<ActorAnswer, String> {
        // 1. 提取会话登录与被踢标记，非被踢且已登录时同步通知 AccountActor 释放占位
        let sessionInfo = sessionActor.state().map(|sessionState| {
            (
                sessionState.session_id,
                sessionState.kicked,
                sessionState.account_id.clone(),
            )
        });
        if let Some((sessionId, isKicked, Some(accountId))) = sessionInfo {
            if !isKicked {
                let logoutReason = if sessionDisconnectedAsk.reason
                    == crate::net::game_client_handler::DISCONNECT_REASON_READ_TIMEOUT
                    || sessionDisconnectedAsk.reason
                        == crate::net::game_client_handler::DISCONNECT_REASON_WRITE_ERROR
                {
                    LogoutReason::LogoutTimeout
                } else {
                    LogoutReason::LogoutNormal
                };
                let _ = self
                    .account_service
                    .call_account_actor_logout(AccountLogoutAsk {
                        account_id: accountId.clone(),
                        session_id: sessionId,
                        reason: logoutReason as i32,
                    })
                    .await;
            }
            debug!(
                "SessionActor 下线: sessionId={}, accountId={}, kicked={}",
                sessionId, accountId, isKicked
            );
        }
        // 2. 关闭当前 SessionActor 并结束会话生命周期
        sessionActor.close();
        Ok(ActorAnswer { ok: true })
    }

    /// 处理优雅停服，向客户端推送停服原因并关闭连接与 SessionActor
    pub async fn handle_shutdown(
        &self,
        sessionActor: &mut SessionActor,
        sessionShutdownAsk: SessionShutdownAsk,
    ) -> Result<ActorAnswer, String> {
        // 1. 规范化停服提示文案并调用统一踢出流程断开客户端连接
        let shutdownMessage = if sessionShutdownAsk.reason.trim().is_empty() {
            "服务器正在关闭维护".to_string()
        } else {
            sessionShutdownAsk.reason
        };
        self.kick_connected_client(
            sessionActor,
            LogoutReason::LogoutServerShutdown,
            shutdownMessage,
        );
        Ok(ActorAnswer { ok: true })
    }

    /// 向被踢出或停服的客户端推送登出原因、关闭传输并结束 SessionActor
    fn kick_connected_client(
        &self,
        sessionActor: &mut SessionActor,
        logoutReason: LogoutReason,
        message: String,
    ) {
        // 1. 标记已踢出、推送登出原因并关闭底层 WebSocket 传输
        if let Some(sessionState) = sessionActor.state_mut() {
            sessionState.kicked = true;
            sessionState.write_client_message(&AccountLogoutPush {
                reason: logoutReason as i32,
                message: message.clone(),
            });
            sessionState.close_transport(message);
        }
        // 2. 关闭当前 SessionActor
        sessionActor.close();
    }

    /// 向当前会话发送账号登录失败推送
    fn send_account_fail(
        &self,
        sessionActor: &SessionActor,
        errorCode: ErrorCode,
        message: impl Into<String>,
    ) {
        if let Some(sessionState) = sessionActor.state() {
            sessionState.write_client_message(&AccountFailPush {
                code: errorCode as i32,
                message: message.into(),
            });
        }
    }
}
