use crate::client_message::PlayerRequestRegistry;
use crate::modules::account::actor::{AccountActor, AccountActorId, AccountActorState};
use crate::modules::account::handler::{AccountLoginHandler, SectorListHandler};
use crate::modules::account::manager::AccountManager;
use crate::modules::session::actor::SessionActor;
use anyhow::Result;
use async_trait::async_trait;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::proto::proto::{AccountLoginReq, LogoutReason, PlayerLoginReq, SectorListReq};
use common::proto::rpc::{
    AccountClientMsgAsk, AccountHeartbeatAsk, AccountLoginAnswer, AccountLoginAsk,
    AccountLogoutAnswer, AccountLogoutAsk, GameKickAccountAnswer, GameKickAccountAsk,
};
use common::service::{Service, ServiceOrder};

/*
 功能：账号领域对外唯一服务入口。
 */
#[derive(Default, Injectable)]
pub struct AccountService {
    // 玩家请求注册表：启动时注册账号登录与区服列表协议处理器
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 账号核心管理器：处理跨服 MongoDB 原子占位、互踢、登出与选服逻辑
    #[inject]
    account_manager: Inject<AccountManager>,
    // 账号登录协议处理器：注册至会话阶段请求分发中心
    #[inject]
    account_login_handler: Inject<AccountLoginHandler>,
    // 区服列表协议处理器：注册至账号阶段请求分发中心
    #[inject]
    sector_list_handler: Inject<SectorListHandler>,
}

impl AccountService {
    /// 处理客户端账号登录请求
    pub async fn handle_account_login(
        &self,
        sessionActor: &mut SessionActor,
        accountLoginReq: AccountLoginReq,
    ) {
        self.account_manager
            .handle_account_login(sessionActor, accountLoginReq)
            .await;
    }

    /// 处理获取区服列表请求
    pub async fn handle_sector_list(
        &self,
        accountActor: &mut AccountActor,
        sessionId: i64,
        sectorListReq: SectorListReq,
    ) {
        self.account_manager
            .handle_sector_list(accountActor, sessionId, sectorListReq)
            .await;
    }

    /// 处理选服进入游戏请求
    pub async fn handle_player_login(
        &self,
        accountActor: &mut AccountActor,
        sessionId: i64,
        playerLoginReq: PlayerLoginReq,
    ) {
        self.account_manager
            .handle_player_login(accountActor, sessionId, playerLoginReq)
            .await;
    }

    pub async fn login(
        &self,
        accountId: String,
        loginName: String,
        sessionId: i64,
    ) -> Option<AccountLoginAnswer> {
        ActorManager::global()
            .call_proto::<AccountActorId, AccountActorState, _, _>(
                AccountActorId(accountId.clone()),
                AccountLoginAsk {
                    account_id: accountId,
                    login_name: loginName,
                    session_id: sessionId,
                },
            )
            .await
    }

    pub async fn kick_account(
        &self,
        kickAccountAsk: GameKickAccountAsk,
    ) -> Option<GameKickAccountAnswer> {
        let accountActorId = AccountActorId(kickAccountAsk.account_id.clone());
        ActorManager::global()
            .call_proto::<AccountActorId, AccountActorState, _, _>(accountActorId, kickAccountAsk)
            .await
    }

    pub fn post_logout(&self, accountId: String, sessionId: i64, logoutReason: LogoutReason) {
        ActorManager::global().post_proto::<AccountActorId, AccountActorState, _>(
            AccountActorId(accountId.clone()),
            AccountLogoutAsk {
                account_id: accountId,
                session_id: sessionId,
                reason: logoutReason as i32,
            },
        );
    }

    pub async fn call_logout(
        &self,
        accountId: String,
        sessionId: i64,
        logoutReason: LogoutReason,
    ) -> Option<AccountLogoutAnswer> {
        ActorManager::global()
            .call_proto::<AccountActorId, AccountActorState, _, _>(
                AccountActorId(accountId.clone()),
                AccountLogoutAsk {
                    account_id: accountId,
                    session_id: sessionId,
                    reason: logoutReason as i32,
                },
            )
            .await
    }

    pub fn post_client_msg(
        &self,
        accountId: String,
        sessionId: i64,
        msgId: i32,
        body: Vec<u8>,
    ) {
        ActorManager::global().post_proto::<AccountActorId, AccountActorState, _>(
            AccountActorId(accountId.clone()),
            AccountClientMsgAsk {
                account_id: accountId,
                session_id: sessionId,
                msg_id: msgId,
                body,
            },
        );
    }

    pub fn post_heartbeat(&self, accountId: String, sessionId: i64) {
        ActorManager::global().post_proto::<AccountActorId, AccountActorState, _>(
            AccountActorId(accountId),
            AccountHeartbeatAsk {
                session_id: sessionId,
            },
        );
    }
}

#[async_trait]
impl Service for AccountService {
    fn name(&self) -> &'static str {
        "AccountService"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }

    async fn on_init(&self) -> Result<()> {
        self.request_registry
            .register_session(self.account_login_handler.arc());
        self.request_registry
            .register_account(self.sector_list_handler.arc());
        Ok(())
    }
}
