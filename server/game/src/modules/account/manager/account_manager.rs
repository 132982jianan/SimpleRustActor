use crate::client_message::PlayerRequestRegistry;
use crate::modules::account::actor::{AccountActor, AccountActorState};
use crate::modules::account::manager::AccountProtoManager;
use crate::modules::player::PlayerService;
use crate::modules::session::SessionService;
use bson::{doc, Bson, DateTime as BsonDateTime};
use common::context::NodeContext;
use common::db::DbAccount;
use common::di::{Inject, Injectable};
use common::modules::config::GlobalConfigModule;
use common::modules::id::IdService;
use common::mongo::Db;
use common::proto::proto::{ErrorCode, LogoutReason, PlayerLoginReq, SectorInfo, SectorListReq};
use common::proto::rpc::{
    AccountClientMsgAnswer, AccountClientMsgAsk, AccountHeartbeatAsk, AccountLoginAnswer,
    AccountLoginAsk, AccountLogoutAnswer, AccountLogoutAsk, ActorAnswer, GameKickAccountAnswer,
    GameKickAccountAsk, PlayerClientMsgAsk, PlayerLoginAsk, PlayerLogoutAsk, SessionKickAsk,
};
use common::proto::ClientMessage;
use common::rpc::Cluster;
use common::time::GameClock;
use tracing::{error, info, warn};

const ACCOUNT_STALE_OCCUPANCY_MILLIS: i64 = 60_000;

/*
 功能：AccountActor 生命周期、MongoDB 原子占位互踢与选服管理器（对齐 SimpleKtActor AccountActorManager）。
 */
#[derive(Default, Injectable)]
pub struct AccountManager {
    // 账号协议组装管理器：统一构建登录响应、失败推送与区服列表协议
    #[inject]
    account_proto_manager: Inject<AccountProtoManager>,
    // 会话领域服务：用于通过 SessionActor 下发响应推送及踢出旧连接
    #[inject]
    session_service: Inject<SessionService>,
    // 玩家领域服务：用于选服进入游戏时调用 PlayerActor 登录、登出与转发上行消息
    #[inject]
    player_service: Inject<PlayerService>,
    // 玩家请求注册表：分发 Account 阶段的客户端协议（区服列表、选服进入游戏）
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 全局配置模块：读取默认 1 服区服编号与名称配置
    #[inject]
    global_config: Inject<GlobalConfigModule>,
    // 分布式发号器服务：新账号首次创建 DbAccount 时生成全局唯一 playerId
    #[inject]
    id_service: Inject<IdService>,
}

impl AccountManager {
    /// 校验账号并争取本节点登录占位，发现旧会话时触发同服或跨服互踢（对齐 KT AccountActorManager.handleLogin）
    pub async fn handle_login(
        &self,
        accountActor: &mut AccountActor,
        accountLoginAsk: AccountLoginAsk,
        spawning: bool,
    ) -> Result<AccountLoginAnswer, String> {
        // 1. 若同节点 AccountActor 已存在，先执行旧连接互踢登出并提示客户端重登
        let accountId = accountActor.id().account_id.clone();

        if !spawning {
            info!("同 Game 账号重入互踢: accountId={}", accountId);
            self.perform_account_logout(
                accountActor,
                LogoutReason::LogoutOtherLogin,
                "您的账号在其他设备登录，已被迫下线",
                true,
            )
            .await;
            return Ok(AccountLoginAnswer {
                ok: false,
                error_code: ErrorCode::LoginAlreadyLogin as i32,
                message: "账号已在线，已将旧连接踢下线，请重新登录".to_string(),
            });
        }

        // 2. 在 MongoDB 中尝试原子占位（gameNodeId 为空时置为本节点）；新账号则首次发号建档
        let selfGameNodeId = NodeContext::node_id().id();
        let physicalNowMillis = GameClock::system_millis();
        let loginDateTime = BsonDateTime::from_millis(physicalNowMillis);
        let accountCollection = &Db::global().db_account;

        let mut dbAccountOption = accountCollection
            .find_one_null_and_update(
                accountId.clone(),
                DbAccount::FIELD_GAME_NODE_ID,
                Bson::Int32(selfGameNodeId),
                doc! {
                    DbAccount::FIELD_GAME_NODE_ID: selfGameNodeId,
                    DbAccount::FIELD_LOGIN_AT: loginDateTime,
                    DbAccount::FIELD_LOGIN_NAME: &accountLoginAsk.login_name,
                },
            )
            .await
            .map_err(|error| format!("查询/占位 DbAccount 失败: {error}"))?;

        if dbAccountOption.is_none() {
            let newPlayerId = self
                .id_service
                .new_player_id()
                .await
                .map_err(|error| format!("生成 playerId 失败: {error}"))?
                .raw();
            let newDbAccount = DbAccount {
                account_id: accountId.clone(),
                login_name: accountLoginAsk.login_name.clone(),
                game_node_id: Some(selfGameNodeId),
                login_at: Some(loginDateTime),
                player_id: newPlayerId,
                created_at: Some(BsonDateTime::from_millis(GameClock::global().now_millis())),
            };
            let inserted = accountCollection
                .insert(&newDbAccount)
                .await
                .map_err(|error| format!("插入 DbAccount 失败: {error}"))?;
            if inserted {
                dbAccountOption = Some(newDbAccount);
            }
        }

        // 3. 占位失败说明账号在其他 Game 节点在线，触发跨服互踢或清理超时占位后拒绝本次登录
        let Some(mut dbAccount) = dbAccountOption else {
            self.kick_remote_or_clear_stale(&accountId, selfGameNodeId, physicalNowMillis)
                .await;
            accountActor.close();
            return Ok(AccountLoginAnswer {
                ok: false,
                error_code: ErrorCode::LoginAlreadyLogin as i32,
                message: "账号正在其他大厅在线，已触发踢出，请重新登录".to_string(),
            });
        };

        // 4. 校验并补齐缺失的 playerId，写入 AccountActor 状态并下发登录成功响应
        if dbAccount.player_id <= 0 {
            let allocatedPlayerId = self
                .id_service
                .new_player_id()
                .await
                .map_err(|error| format!("补发 playerId 失败: {error}"))?
                .raw();
            let _ = accountCollection
                .update_one(
                    doc! { "_id": &accountId },
                    doc! { "$set": { "playerId": allocatedPlayerId } },
                )
                .await;
            dbAccount.player_id = allocatedPlayerId;
        }

        let defaultSectorInfo = self.resolve_default_sector_info(&dbAccount).await;
        accountActor.set_state(AccountActorState {
            db_account: dbAccount,
            session_id: accountLoginAsk.session_id,
            player_id: None,
        });

        let accountLoginResponse = self
            .account_proto_manager
            .build_account_login_response(accountId.clone(), defaultSectorInfo);
        self.post_to_client(
            accountLoginAsk.session_id,
            &accountId,
            None,
            &accountLoginResponse,
        );

        info!(
            "AccountActor 登录占位成功: accountId={}, sessionId={}, gameId={}",
            accountId, accountLoginAsk.session_id, selfGameNodeId
        );
        Ok(AccountLoginAnswer {
            ok: true,
            error_code: ErrorCode::ErrOk as i32,
            message: String::new(),
        })
    }

    /// 请求原 Game 节点踢出旧会话；若目标节点失联且占位超过 1 分钟，则原子清理过期占位
    async fn kick_remote_or_clear_stale(
        &self,
        accountId: &str,
        selfGameNodeId: i32,
        physicalNowMillis: i64,
    ) {
        // 1. 查询当前账号在 MongoDB 中的节点占位信息，忽略已释放或属于本节点的占位
        let accountCollection = &Db::global().db_account;
        let Ok(Some(existingAccount)) = accountCollection.find_by_id(accountId.to_string()).await
        else {
            return;
        };
        let Some(oldGameNodeId) = existingAccount.game_node_id else {
            return;
        };
        if oldGameNodeId == selfGameNodeId {
            return;
        }

        // 2. 向原 Game 节点发起跨服互踢 RPC 调用
        let gameKickAccountAsk = GameKickAccountAsk {
            account_id: accountId.to_string(),
            reason: LogoutReason::LogoutOtherLogin as i32,
            message: "您的账号在其他设备登录，已被迫下线".to_string(),
        };
        let kickAnswer = Cluster::call_game(oldGameNodeId, move |mut gameClient| async move {
            gameClient
                .kick_account(Cluster::request(gameKickAccountAsk))
                .await
        })
        .await;

        // 3. 若原节点失联且占位超过 1 分钟，通过条件更新原子清理过期占位
        let kicked = kickAnswer.is_some();
        let lastLoginMillis = existingAccount
            .login_at
            .map(|loginAt| loginAt.timestamp_millis())
            .unwrap_or(0);
        if !kicked && lastLoginMillis + ACCOUNT_STALE_OCCUPANCY_MILLIS < physicalNowMillis {
            let filterDocument = match existingAccount.login_at {
                Some(loginAt) => doc! {
                    DbAccount::FIELD_ID: accountId,
                    DbAccount::FIELD_GAME_NODE_ID: oldGameNodeId,
                    DbAccount::FIELD_LOGIN_AT: loginAt,
                },
                None => doc! {
                    DbAccount::FIELD_ID: accountId,
                    DbAccount::FIELD_GAME_NODE_ID: oldGameNodeId,
                    "$or": [
                        { DbAccount::FIELD_LOGIN_AT: Bson::Null },
                        { DbAccount::FIELD_LOGIN_AT: { "$exists": false } }
                    ]
                },
            };
            let _ = accountCollection
                .find_one_and_update(
                    filterDocument,
                    doc! {
                        "$unset": {
                            DbAccount::FIELD_GAME_NODE_ID: "",
                            DbAccount::FIELD_LOGIN_AT: ""
                        }
                    },
                )
                .await;
            warn!(
                "目标 Game 失联且占位超 1 分钟，已原子清理过期占位: accountId={}, oldGameId={}",
                accountId, oldGameNodeId
            );
        }
    }

    /// 响应跨服互踢或本机停服广播，登出玩家、释放占位并踢下旧客户端
    pub async fn handle_kick(
        &self,
        accountActor: &mut AccountActor,
        gameKickAccountAsk: GameKickAccountAsk,
    ) -> Result<GameKickAccountAnswer, String> {
        let logoutReason = LogoutReason::try_from(gameKickAccountAsk.reason)
            .unwrap_or(LogoutReason::LogoutOtherLogin);
        self.perform_account_logout(accountActor, logoutReason, &gameKickAccountAsk.message, true)
            .await;
        Ok(GameKickAccountAnswer { ok: true })
    }

    /// 检查断线会话是否仍属于当前账号，再释放账号占位与玩家状态
    pub async fn handle_logout(
        &self,
        accountActor: &mut AccountActor,
        accountLogoutAsk: AccountLogoutAsk,
    ) -> Result<AccountLogoutAnswer, String> {
        // 1. 校验断线会话是否为当前账号绑定的活跃会话
        let Some(accountState) = accountActor.state() else {
            accountActor.close();
            return Ok(AccountLogoutAnswer { ok: true });
        };
        if accountState.session_id != accountLogoutAsk.session_id {
            return Ok(AccountLogoutAnswer { ok: false });
        }
        // 2. 解析登出原因并执行完整的账号与角色下线释放流程
        let logoutReason =
            LogoutReason::try_from(accountLogoutAsk.reason).unwrap_or(LogoutReason::LogoutNormal);
        self.perform_account_logout(accountActor, logoutReason, "连接断开", false)
            .await;
        Ok(AccountLogoutAnswer { ok: true })
    }

    /// 等待玩家下线保存，条件释放 MongoDB 账号占位并按退出原因处理客户端连接（对齐 KT performAccountLogout）
    pub async fn perform_account_logout(
        &self,
        accountActor: &mut AccountActor,
        logoutReason: LogoutReason,
        message: &str,
        kickClient: bool,
    ) {
        // 1. 若账号已登录角色，先同步等待 PlayerActor 完成保存与离线清理
        let Some(accountState) = accountActor.state_mut() else {
            accountActor.close();
            return;
        };

        let sessionId = accountState.session_id;
        if let Some(playerId) = accountState.player_id.take() {
            let _ = self
                .player_service
                .call_player_actor_logout(
                    playerId,
                    PlayerLogoutAsk {
                        session_id: sessionId,
                        reason: logoutReason as i32,
                    },
                )
                .await;
        }

        // 2. 通过条件替换安全释放 MongoDB 中属于当前会话的节点占位
        let currentDbAccount = accountState.db_account.clone();
        let mut clearedAccount = currentDbAccount.clone();
        clearedAccount.game_node_id = None;
        clearedAccount.login_at = None;

        let filterDocument = match (currentDbAccount.game_node_id, currentDbAccount.login_at) {
            (Some(gameNodeId), Some(loginAt)) => doc! {
                DbAccount::FIELD_ID: &currentDbAccount.account_id,
                DbAccount::FIELD_GAME_NODE_ID: gameNodeId,
                DbAccount::FIELD_LOGIN_AT: loginAt,
            },
            (Some(gameNodeId), None) => doc! {
                DbAccount::FIELD_ID: &currentDbAccount.account_id,
                DbAccount::FIELD_GAME_NODE_ID: gameNodeId,
            },
            _ => doc! {
                DbAccount::FIELD_ID: &currentDbAccount.account_id,
                DbAccount::FIELD_GAME_NODE_ID: NodeContext::node_id().id(),
            },
        };
        let _ = Db::global()
            .db_account
            .replace_one_conditional(filterDocument, &clearedAccount)
            .await;

        // 3. 按需通知 SessionActor 踢出客户端连接，最后关闭本 AccountActor
        if kickClient {
            self.session_service
                .post_session_actor_kick(SessionKickAsk {
                    session_id: sessionId,
                    reason: logoutReason as i32,
                    message: message.to_string(),
                });
        }

        let accountId = accountActor.id().account_id.clone();
        accountActor.close();
        info!(
            "AccountActor 已登出并释放占位: accountId={}, reason={:?}",
            accountId, logoutReason
        );
    }

    /// 校验当前账号会话并将上行协议投递给 Account 处理器或已登录的 PlayerActor
    pub async fn handle_client_msg(
        &self,
        accountActor: &mut AccountActor,
        accountClientMessageAsk: AccountClientMsgAsk,
    ) -> Result<AccountClientMsgAnswer, String> {
        // 1. 校验消息所属会话是否与当前账号绑定会话一致
        let Some(accountState) = accountActor.state() else {
            return Ok(AccountClientMsgAnswer { ok: false });
        };
        if accountState.session_id != accountClientMessageAsk.session_id {
            return Ok(AccountClientMsgAnswer { ok: false });
        }
        let sessionId = accountState.session_id;
        let activePlayerId = accountState.player_id;

        // 2. 优先匹配 Account 阶段协议处理器（区服列表、选服进入游戏）
        if let Some(accountHandler) = self
            .request_registry
            .get_account(accountClientMessageAsk.msg_id)
        {
            let _ = accountHandler
                .dispatch(accountActor, &accountClientMessageAsk.body)
                .await;
            return Ok(AccountClientMsgAnswer { ok: true });
        }

        // 3. 其余业务协议校验已进服状态后异步转发至对应 PlayerActor
        let Some(playerId) = activePlayerId else {
            warn!(
                "玩家尚未进入 1 服，忽略消息: accountId={}, msgId={}",
                accountActor.id().account_id,
                accountClientMessageAsk.msg_id
            );
            return Ok(AccountClientMsgAnswer { ok: false });
        };

        let delivered = self.player_service.post_player_actor_client_msg(
            playerId,
            PlayerClientMsgAsk {
                session_id: sessionId,
                msg_id: accountClientMessageAsk.msg_id,
                body: accountClientMessageAsk.body,
            },
        );
        Ok(AccountClientMsgAnswer { ok: delivered })
    }

    /// 核对当前账号会话并将心跳转发至在线 PlayerActor
    pub async fn handle_heartbeat(
        &self,
        accountActor: &mut AccountActor,
        accountHeartbeatAsk: AccountHeartbeatAsk,
    ) -> Result<ActorAnswer, String> {
        // 1. 校验当前账号绑定会话并在角色已在线时转发心跳至 PlayerActor
        if let Some(accountState) = accountActor.state() {
            if accountState.session_id == accountHeartbeatAsk.session_id {
                if let Some(playerId) = accountState.player_id {
                    self.player_service.post_player_actor_heartbeat(playerId);
                }
            }
        }
        Ok(ActorAnswer { ok: true })
    }

    /// 处理获取区服列表请求（返回默认 1 服信息与角色摘要）
    pub async fn handle_sector_list(
        &self,
        accountActor: &mut AccountActor,
        _sectorListRequest: SectorListReq,
    ) {
        // 1. 查询默认 1 服区服信息与已有角色摘要
        let Some(accountState) = accountActor.state() else {
            return;
        };
        let sectorInfo = self
            .resolve_default_sector_info(&accountState.db_account)
            .await;
        // 2. 组装区服列表响应并推送给当前会话客户端
        let sectorListResponse = self
            .account_proto_manager
            .build_sector_list_response(vec![sectorInfo]);
        self.post_to_client(
            accountState.session_id,
            &accountState.db_account.account_id,
            accountState.player_id,
            &sectorListResponse,
        );
    }

    /// 处理选服进入游戏请求（校验 1 服并通过 PlayerActor 登录角色，对齐 KT handlePlayerLogin）
    pub async fn handle_player_login(
        &self,
        accountActor: &mut AccountActor,
        playerLoginRequest: PlayerLoginReq,
    ) {
        // 1. 提取账号上下文并校验请求目标区服是否为合法默认区服
        let Some(accountState) = accountActor.state() else {
            return;
        };
        let sessionId = accountState.session_id;
        let accountId = accountState.db_account.account_id.clone();
        let loginName = accountState.db_account.login_name.clone();
        let playerId = accountState.db_account.player_id;
        let currentPlayerId = accountState.player_id;

        let globalConfig = self.global_config.get();
        let resolvedSectorId = if playerLoginRequest.sector_id > 0 {
            playerLoginRequest.sector_id
        } else {
            globalConfig.default_sector_id
        };
        if resolvedSectorId != globalConfig.default_sector_id {
            let errorResponse = self
                .account_proto_manager
                .build_player_login_error_response(ErrorCode::LoginSectorNotFound, resolvedSectorId);
            self.post_to_client(sessionId, &accountId, currentPlayerId, &errorResponse);
            return;
        }

        // 2. 同步调用 PlayerActor 执行角色建档加载与上线初始化
        let playerLoginAnswer = self
            .player_service
            .call_player_actor_login(
                playerId,
                PlayerLoginAsk {
                    account_id: accountId.clone(),
                    login_name: loginName,
                    session_id: sessionId,
                    sector_id: resolvedSectorId,
                },
            )
            .await;

        // 3. 登录成功则绑定 playerId，失败则回滚登出并向客户端返回繁忙错误
        if playerLoginAnswer.ok {
            if let Some(accountState) = accountActor.state_mut() {
                accountState.player_id = Some(playerId);
            }
        } else {
            error!("玩家登录初始化失败: playerId={}", playerId);
            let _ = self
                .player_service
                .call_player_actor_logout(
                    playerId,
                    PlayerLogoutAsk {
                        session_id: sessionId,
                        reason: LogoutReason::LogoutNormal as i32,
                    },
                )
                .await;
            if let Some(accountState) = accountActor.state_mut() {
                accountState.player_id = None;
            }
            let errorResponse = self
                .account_proto_manager
                .build_player_login_error_response(ErrorCode::ErrServerBusy, resolvedSectorId);
            self.post_to_client(sessionId, &accountId, None, &errorResponse);
        }
    }

    /// 解析登录与选服响应中的默认 1 服信息（含已有角色昵称摘要）
    pub async fn resolve_default_sector_info(&self, dbAccount: &DbAccount) -> SectorInfo {
        // 1. 若账号已分配 playerId，查询 MongoDB 确认是否已有角色及昵称
        let globalConfig = self.global_config.get();
        let mut hasRole = false;
        let mut roleNickname = String::new();
        if dbAccount.player_id > 0 {
            if let Ok(Some(existingPlayer)) = Db::global()
                .db_player
                .find_by_id(dbAccount.player_id)
                .await
            {
                hasRole = true;
                roleNickname = existingPlayer.nickname;
            }
        }
        // 2. 组装包含默认区服配置与角色摘要的 SectorInfo
        SectorInfo {
            sector_id: globalConfig.default_sector_id,
            sector_name: globalConfig.default_sector_name.clone(),
            status: 1,
            has_role: hasRole,
            role_nickname: roleNickname,
        }
    }

    /// 将账号阶段响应或推送经由 SessionActor 发送给当前绑定的客户端连接
    fn post_to_client<M: ClientMessage>(
        &self,
        sessionId: i64,
        accountId: &str,
        playerId: Option<i64>,
        message: &M,
    ) {
        // 1. 通过 SessionService 将强类型客户端协议投递至目标 SessionActor
        self.session_service.post_session_actor_client_message(
            sessionId,
            accountId.to_string(),
            playerId.unwrap_or(0),
            message,
        );
    }
}
