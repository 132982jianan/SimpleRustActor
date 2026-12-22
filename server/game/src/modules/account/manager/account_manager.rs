use crate::client_message::PlayerRequestRegistry;
use crate::modules::account::actor::{AccountActor, AccountActorState};
use crate::modules::account::manager::AccountProtoManager;
use crate::modules::account::AccountService;
use crate::modules::player::PlayerService;
use crate::modules::session::actor::SessionActor;
use crate::modules::session::SessionService;
use bson::{doc, Bson, DateTime as BsonDateTime};
use common::context::NodeContext;
use common::db::DbAccount;
use common::di::{Inject, Injectable};
use common::modules::config::GlobalConfigModule;
use common::modules::id::IdService;
use common::mongo::Db;
use common::proto::proto::{
    AccountLoginReq, ErrorCode, LoginType, LogoutReason, PlayerLoginReq, SectorInfo, SectorListReq,
};
use common::proto::rpc::{
    AccountClientMsgAnswer, AccountClientMsgAsk, AccountHeartbeatAsk, AccountLoginAnswer,
    AccountLoginAsk, AccountLogoutAnswer, AccountLogoutAsk, ActorAnswer, GameKickAccountAnswer,
    GameKickAccountAsk,
};
use common::rpc::Cluster;
use common::time::GameClock;
use tracing::{info, warn};

const STALE_LOCK_MS: i64 = 60_000;

/// 账号跨服 MongoDB 原子占位、互踢与选服管理器（通过 #[inject] 自动注入依赖）
#[derive(Default, Injectable)]
pub struct AccountManager {
    // 账号领域服务：用于发起本节点 AccountActor 跨服原子占位登录调用
    #[inject]
    account_service: Inject<AccountService>,
    // 账号协议组装管理器：统一构建登录响应、失败推送与区服列表协议
    #[inject]
    account_proto_manager: Inject<AccountProtoManager>,
    // 会话领域服务：用于踢出旧会话连接及向指定会话下发选服/登录响应
    #[inject]
    session_service: Inject<SessionService>,
    // 玩家领域服务：用于选服进入游戏时拉起或登出 PlayerActor 并转发上行消息
    #[inject]
    player_service: Inject<PlayerService>,
    // 玩家请求注册表：分发 Account 阶段的客户端协议（如选服列表、角色登录）
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 全局配置模块：读取默认 1 服区服 ID 与名称配置
    #[inject]
    global_config: Inject<GlobalConfigModule>,
    // 分布式发号器服务：新账号首次进服时生成全局唯一 playerId
    #[inject]
    id_service: Inject<IdService>,
}

impl AccountManager {
    pub async fn handle_login(
        &self,
        ctx: &mut AccountActor,
        ask: AccountLoginAsk,
        spawning: bool,
    ) -> Result<AccountLoginAnswer, String> {
        let self_game_id = NodeContext::node_id().id();

        if !spawning {
            if let Some(old_state) = ctx.state().cloned() {
                info!(
                    "同 Game 顶号互踢: account={}, oldSession={}, newSession={}",
                    old_state.account_id, old_state.session_id, ask.session_id
                );
                self.kick_and_release(
                    ctx,
                    old_state,
                    LogoutReason::LogoutOtherLogin,
                    "您的账号在其他设备登录，当前连接已下线",
                )
                .await;
            }
            return Ok(AccountLoginAnswer {
                ok: false,
                error_code: ErrorCode::LoginAlreadyLogin as i32,
                message: "账号已在其他设备登录（已踢出旧连接，请重新登录）".to_string(),
            });
        }

        let phys_now = GameClock::system_millis();
        let col = &Db::global().db_account;

        let acquired = col
            .find_one_null_and_update(
                ask.account_id.clone(),
                "gameNodeId",
                doc! {
                    "gameNodeId": self_game_id,
                    "loginAt": BsonDateTime::from_millis(phys_now),
                    "loginName": &ask.login_name,
                },
            )
            .await
            .map_err(|e| format!("查询/占位 DbAccount 失败: {e}"))?;

        let account_doc = if let Some(doc) = acquired {
            doc
        } else {
            match col
                .find_by_id(ask.account_id.clone())
                .await
                .map_err(|e| format!("读取 DbAccount 失败: {e}"))?
            {
                None => {
                    let new_doc = DbAccount {
                        account_id: ask.account_id.clone(),
                        login_name: ask.login_name.clone(),
                        game_node_id: Some(self_game_id),
                        login_at: Some(BsonDateTime::from_millis(phys_now)),
                        player_id: None,
                    };
                    match col
                        .insert(&new_doc)
                        .await
                        .map_err(|e| format!("插入 DbAccount 失败: {e}"))?
                    {
                        true => new_doc,
                        false => {
                            Self::handle_existing_placeholder(
                                &ask.account_id,
                                self_game_id,
                                phys_now,
                            )
                            .await;
                            ctx.close();
                            return Ok(AccountLoginAnswer {
                                ok: false,
                                error_code: ErrorCode::LoginAlreadyLogin as i32,
                                message: "账号正在其他设备登录，请稍后重试".to_string(),
                            });
                        }
                    }
                }
                Some(_) => {
                    Self::handle_existing_placeholder(&ask.account_id, self_game_id, phys_now)
                        .await;
                    ctx.close();
                    return Ok(AccountLoginAnswer {
                        ok: false,
                        error_code: ErrorCode::LoginAlreadyLogin as i32,
                        message: "账号已在其他节点登录（已触发跨服互踢，请重新登录）".to_string(),
                    });
                }
            }
        };

        ctx.set_state(AccountActorState {
            account_id: ask.account_id.clone(),
            login_name: ask.login_name,
            session_id: ask.session_id,
            player_id: account_doc.player_id,
            logged_in_player: false,
        });

        info!(
            "账号占位成功: account={}, session={}, game=game{}",
            ask.account_id, ask.session_id, self_game_id
        );
        Ok(AccountLoginAnswer {
            ok: true,
            error_code: ErrorCode::ErrOk as i32,
            message: String::new(),
        })
    }

    async fn handle_existing_placeholder(account_id: &str, self_game_id: i32, phys_now: i64) {
        let col = &Db::global().db_account;
        let Ok(Some(existing)) = col.find_by_id(account_id.to_string()).await else {
            return;
        };
        let Some(old_game_id) = existing.game_node_id else {
            return;
        };
        if old_game_id == self_game_id {
            let stale = existing
                .login_at
                .map(|dt| phys_now - dt.timestamp_millis() >= STALE_LOCK_MS)
                .unwrap_or(true);
            if stale {
                let _ = col
                    .find_one_and_update(
                        doc! { "_id": account_id, "gameNodeId": old_game_id },
                        doc! { "$set": { "gameNodeId": Bson::Null } },
                    )
                    .await;
                warn!("清理本节点遗留过期账号占位: account={}", account_id);
            }
            return;
        }

        let kick_ask = GameKickAccountAsk {
            account_id: account_id.to_string(),
            reason: LogoutReason::LogoutOtherLogin as i32,
            message: "您的账号在其他设备登录，当前连接已下线".to_string(),
        };
        let kicked = Cluster::call_game(old_game_id, move |mut c| async move {
            c.kick_account(Cluster::request(kick_ask)).await
        })
        .await;

        if kicked.is_none() {
            let stale = existing
                .login_at
                .map(|dt| phys_now - dt.timestamp_millis() >= STALE_LOCK_MS)
                .unwrap_or(true);
            if stale {
                let _ = col
                    .find_one_and_update(
                        doc! { "_id": account_id, "gameNodeId": old_game_id },
                        doc! { "$set": { "gameNodeId": Bson::Null } },
                    )
                    .await;
                warn!(
                    "旧节点 game{} 失联且占位超 1 分钟，已原子清空账号占位: account={}",
                    old_game_id, account_id
                );
            }
        }
    }

    pub async fn handle_kick(
        &self,
        ctx: &mut AccountActor,
        ask: GameKickAccountAsk,
    ) -> Result<GameKickAccountAnswer, String> {
        let Some(state) = ctx.state().cloned() else {
            ctx.close();
            return Ok(GameKickAccountAnswer { ok: false });
        };
        let reason = LogoutReason::try_from(ask.reason).unwrap_or(LogoutReason::LogoutOtherLogin);
        self.kick_and_release(ctx, state, reason, &ask.message).await;
        Ok(GameKickAccountAnswer { ok: true })
    }

    pub async fn handle_logout(
        &self,
        ctx: &mut AccountActor,
        ask: AccountLogoutAsk,
    ) -> Result<AccountLogoutAnswer, String> {
        let Some(state) = ctx.state().cloned() else {
            ctx.close();
            return Ok(AccountLogoutAnswer { ok: true });
        };
        if state.session_id != ask.session_id {
            return Ok(AccountLogoutAnswer { ok: false });
        }
        let reason = LogoutReason::try_from(ask.reason).unwrap_or(LogoutReason::LogoutNormal);
        self.release_player_and_placeholder(&state, reason).await;
        ctx.close();
        Ok(AccountLogoutAnswer { ok: true })
    }

    pub async fn handle_client_msg(
        &self,
        ctx: &mut AccountActor,
        ask: AccountClientMsgAsk,
    ) -> Result<AccountClientMsgAnswer, String> {
        let Some(state) = ctx.state().cloned() else {
            return Ok(AccountClientMsgAnswer { ok: false });
        };
        if state.session_id != ask.session_id {
            return Ok(AccountClientMsgAnswer { ok: false });
        }

        if let Some(handler) = self.request_registry.get_account(ask.msg_id) {
            handler.dispatch(ctx, ask.session_id, &ask.body).await;
            return Ok(AccountClientMsgAnswer { ok: true });
        }

        if let Some(pid) = state.player_id {
            if state.logged_in_player {
                self.player_service
                    .post_client_msg(pid, ask.session_id, ask.msg_id, ask.body);
                return Ok(AccountClientMsgAnswer { ok: true });
            }
        }
        Ok(AccountClientMsgAnswer { ok: false })
    }

    pub async fn handle_heartbeat(
        &self,
        ctx: &mut AccountActor,
        ask: AccountHeartbeatAsk,
    ) -> Result<ActorAnswer, String> {
        if let Some(state) = ctx.state() {
            if state.session_id == ask.session_id && state.logged_in_player {
                if let Some(pid) = state.player_id {
                    self.player_service.post_heartbeat(pid);
                }
            }
        }
        Ok(ActorAnswer { ok: true })
    }

    async fn kick_and_release(
        &self,
        ctx: &mut AccountActor,
        state: AccountActorState,
        reason: LogoutReason,
        message: &str,
    ) {
        self.session_service
            .kick_session(state.session_id, reason, message);
        self.release_player_and_placeholder(&state, reason).await;
        ctx.close();
    }

    async fn release_player_and_placeholder(&self, state: &AccountActorState, reason: LogoutReason) {
        if state.logged_in_player {
            if let Some(pid) = state.player_id {
                let _ = self
                    .player_service
                    .logout_player(pid, state.session_id, reason)
                    .await;
            }
        }
        let self_game_id = NodeContext::node_id().id();
        let _ = Db::global()
            .db_account
            .update_one(
                doc! { "_id": &state.account_id, "gameNodeId": self_game_id },
                doc! { "$set": { "gameNodeId": Bson::Null } },
            )
            .await;
        info!("已释放账号 MongoDB 占位: account={}", state.account_id);
    }

    /// 处理客户端账号登录请求（校验参数 -> AccountActor 跨服原子占位 -> 绑定 session）
    pub async fn handle_account_login(
        &self,
        sessionActor: &mut SessionActor,
        accountLoginReq: AccountLoginReq,
    ) {
        let Some(sessionState) = sessionActor.state_mut() else {
            return;
        };

        let loginName = accountLoginReq.login_name.trim().to_string();
        if accountLoginReq.login_type != LoginType::LoginDebug as i32
            || loginName.is_empty()
            || loginName.chars().count() > 32
        {
            let failPush = self.account_proto_manager.build_account_fail_push(
                ErrorCode::LoginInvalidAccount as i32,
                "登录账号名不合法（长度需 1~32 字符）",
            );
            sessionState.write_client_message(&failPush);
            return;
        }

        let accountId = format!("debug_{loginName}");
        let sessionId = sessionState.session_id;
        let loginAnswer = self
            .account_service
            .login(accountId.clone(), loginName, sessionId)
            .await;

        let Some(loginAnswer) = loginAnswer else {
            let failPush = self.account_proto_manager.build_account_fail_push(
                ErrorCode::ErrServerBusy as i32,
                "登录服务繁忙，请重试",
            );
            sessionState.write_client_message(&failPush);
            return;
        };

        if !loginAnswer.ok {
            let failPush = self
                .account_proto_manager
                .build_account_fail_push(loginAnswer.error_code, loginAnswer.message);
            sessionState.write_client_message(&failPush);
            return;
        }

        sessionState.account_id = Some(accountId.clone());
        let defaultSector = self.build_default_sector(&accountId).await;
        let loginResp = self
            .account_proto_manager
            .build_account_login_resp(accountId, defaultSector);
        sessionState.write_client_message(&loginResp);
    }

    /// 处理获取区服列表请求（固定返回 1 服信息）
    pub async fn handle_sector_list(
        &self,
        accountActor: &mut AccountActor,
        sessionId: i64,
        _sectorListReq: SectorListReq,
    ) {
        let Some(accountState) = accountActor.state() else {
            return;
        };
        let sectorInfo = self.build_default_sector(&accountState.account_id).await;
        let sectorListResp = self
            .account_proto_manager
            .build_sector_list_resp(vec![sectorInfo]);
        self.session_service
            .post_to_client(sessionId, &sectorListResp);
    }

    /// 处理选服进入游戏请求（校验 1 服 -> 分配/复用 playerId -> 拉起 PlayerActor）
    pub async fn handle_player_login(
        &self,
        accountActor: &mut AccountActor,
        sessionId: i64,
        playerLoginReq: PlayerLoginReq,
    ) {
        let Some(accountState) = accountActor.state_mut() else {
            return;
        };

        let globalConfig = self.global_config.get();
        if playerLoginReq.sector_id != globalConfig.default_sector_id {
            let errorResp = self.account_proto_manager.build_player_login_error_resp(
                ErrorCode::LoginSectorNotFound,
                playerLoginReq.sector_id,
            );
            self.session_service.post_to_client(sessionId, &errorResp);
            return;
        }

        let playerId = match accountState.player_id {
            Some(existingPlayerId) => existingPlayerId,
            None => match self.id_service.new_player_id().await {
                Ok(newPlayerId) => {
                    accountState.player_id = Some(newPlayerId.raw());
                    newPlayerId.raw()
                }
                Err(_) => {
                    let errorResp = self.account_proto_manager.build_player_login_error_resp(
                        ErrorCode::ErrServerBusy,
                        playerLoginReq.sector_id,
                    );
                    self.session_service.post_to_client(sessionId, &errorResp);
                    return;
                }
            },
        };

        let loginOk = self
            .player_service
            .login_player(
                playerId,
                accountState.account_id.clone(),
                accountState.login_name.clone(),
                sessionId,
                playerLoginReq.sector_id,
            )
            .await;

        if loginOk {
            accountState.logged_in_player = true;
        } else {
            let errorResp = self.account_proto_manager.build_player_login_error_resp(
                ErrorCode::ErrServerBusy,
                playerLoginReq.sector_id,
            );
            self.session_service.post_to_client(sessionId, &errorResp);
        }
    }

    pub async fn build_default_sector(&self, account_id: &str) -> SectorInfo {
        let g = self.global_config.get();
        let mut has_role = false;
        let mut role_nickname = String::new();
        if let Ok(Some(acc)) = Db::global()
            .db_account
            .find_by_id(account_id.to_string())
            .await
        {
            if let Some(pid) = acc.player_id {
                if let Ok(Some(player)) = Db::global().db_player.find_by_id(pid).await {
                    has_role = true;
                    role_nickname = player.nickname;
                }
            }
        }
        SectorInfo {
            sector_id: g.default_sector_id,
            sector_name: g.default_sector_name.clone(),
            status: 1,
            has_role,
            role_nickname,
        }
    }
}
