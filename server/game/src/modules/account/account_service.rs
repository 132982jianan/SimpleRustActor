use crate::modules::account::actor::{AccountActor, AccountActorId, AccountActorState};
use crate::modules::account::manager::AccountManager;
use async_trait::async_trait;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::proto::proto::{ErrorCode, LogoutReason, PlayerLoginReq, SectorListReq};
use common::proto::rpc::{
    AccountClientMsgAnswer, AccountClientMsgAsk, AccountHeartbeatAsk, AccountLoginAnswer,
    AccountLoginAsk, AccountLogoutAnswer, AccountLogoutAsk, ActorAnswer, GameKickAccountAnswer,
    GameKickAccountAsk,
};
use common::service::{Service, ServiceOrder};

/*
 功能：Game 账号领域的唯一对外服务入口，全部跨 Actor 通信采用 Protobuf（对齐 SimpleKtActor AccountService）。
 */
#[derive(Default, Injectable)]
pub struct AccountService {
    // 组合式 Actor 管理器：向指定 accountId 的 AccountActor 派发登录、登出、互踢、心跳、上行路由与停服消息
    #[inject]
    actor_manager: Inject<ActorManager>,
    // 账号核心管理器：处理跨服 MongoDB 原子占位、互踢、登出与选服逻辑
    #[inject]
    account_manager: Inject<AccountManager>,
}

impl AccountService {
    /******************* 跨 Actor 投递与调用接口 *******************/

    /// 调用 AccountActor 执行账号登录原子占位与跨服互踢
    pub async fn call_account_actor_login(
        &self,
        accountLoginAsk: AccountLoginAsk,
    ) -> AccountLoginAnswer {
        // 1. 构造 AccountActorId 并同步调用登录占位，超时或不可用时返回繁忙兜底
        let accountActorId = AccountActorId::new(accountLoginAsk.account_id.clone());
        self.actor_manager
            .call_proto::<AccountActorId, AccountActorState, _, _>(accountActorId, accountLoginAsk)
            .await
            .unwrap_or_else(|| AccountLoginAnswer {
                ok: false,
                error_code: ErrorCode::ErrServerBusy as i32,
                message: "账号服务暂不可用".to_string(),
            })
    }

    /// 调用 AccountActor 执行账号断线或正常登出清理
    pub async fn call_account_actor_logout(
        &self,
        accountLogoutAsk: AccountLogoutAsk,
    ) -> AccountLogoutAnswer {
        let accountActorId = AccountActorId::new(accountLogoutAsk.account_id.clone());
        self.actor_manager
            .call_proto::<AccountActorId, AccountActorState, _, _>(accountActorId, accountLogoutAsk)
            .await
            .unwrap_or(AccountLogoutAnswer { ok: false })
    }

    /// 调用 AccountActor 执行跨 Game 互踢旧在线账号
    pub async fn call_account_actor_kick(
        &self,
        gameKickAccountAsk: GameKickAccountAsk,
    ) -> GameKickAccountAnswer {
        let accountActorId = AccountActorId::new(gameKickAccountAsk.account_id.clone());
        self.actor_manager
            .call_proto::<AccountActorId, AccountActorState, _, _>(
                accountActorId,
                gameKickAccountAsk,
            )
            .await
            .unwrap_or(GameKickAccountAnswer { ok: false })
    }

    /// 停服时优雅关闭本节点全部在线 AccountActor 并等待玩家落库完成
    pub async fn call_all_account_actor_shutdown(&self) {
        self.actor_manager
            .finalize_proto::<AccountActorId, AccountActorState, _>(GameKickAccountAsk {
                account_id: String::new(),
                reason: LogoutReason::LogoutServerShutdown as i32,
                message: "游戏服务器正在关闭维护".to_string(),
            })
            .await;
    }

    /// 异步投递客户端上行消息至 AccountActor 并路由至选服或 PlayerActor
    pub fn post_account_actor_client_msg(
        &self,
        accountClientMessageAsk: AccountClientMsgAsk,
    ) -> AccountClientMsgAnswer {
        let accountActorId = AccountActorId::new(accountClientMessageAsk.account_id.clone());
        self.actor_manager.post_proto::<AccountActorId, AccountActorState, _>(
            accountActorId,
            accountClientMessageAsk,
        );
        AccountClientMsgAnswer { ok: true }
    }

    /// 收到已登录会话的心跳时，异步投递至对应 AccountActor 转发给在线 PlayerActor
    pub fn post_account_actor_heartbeat(&self, accountId: String, sessionId: i64) {
        self.actor_manager.post_proto::<AccountActorId, AccountActorState, _>(
            AccountActorId::new(accountId),
            AccountHeartbeatAsk {
                session_id: sessionId,
            },
        );
    }

    /******************* AccountActor 邮箱内处理入口 *******************/

    /// 处理获取区服列表请求
    pub async fn handle_sector_list(
        &self,
        accountActor: &mut AccountActor,
        sectorListRequest: SectorListReq,
    ) {
        self.account_manager
            .handle_sector_list(accountActor, sectorListRequest)
            .await;
    }

    /// 处理选服进入游戏请求
    pub async fn handle_player_login(
        &self,
        accountActor: &mut AccountActor,
        playerLoginRequest: PlayerLoginReq,
    ) {
        self.account_manager
            .handle_player_login(accountActor, playerLoginRequest)
            .await;
    }

    /// 在 AccountActor 邮箱内执行账号原子占位与互踢
    pub async fn handle_login(
        &self,
        accountActor: &mut AccountActor,
        accountLoginAsk: AccountLoginAsk,
        spawning: bool,
    ) -> Result<AccountLoginAnswer, String> {
        self.account_manager
            .handle_login(accountActor, accountLoginAsk, spawning)
            .await
    }

    /// 在 AccountActor 邮箱内响应跨服互踢或停服广播
    pub async fn handle_kick(
        &self,
        accountActor: &mut AccountActor,
        gameKickAccountAsk: GameKickAccountAsk,
    ) -> Result<GameKickAccountAnswer, String> {
        self.account_manager
            .handle_kick(accountActor, gameKickAccountAsk)
            .await
    }

    /// 在 AccountActor 邮箱内响应会话断开并释放账号占位
    pub async fn handle_logout(
        &self,
        accountActor: &mut AccountActor,
        accountLogoutAsk: AccountLogoutAsk,
    ) -> Result<AccountLogoutAnswer, String> {
        self.account_manager
            .handle_logout(accountActor, accountLogoutAsk)
            .await
    }

    /// 在 AccountActor 邮箱内分发账号与角色阶段客户端请求
    pub async fn handle_client_msg(
        &self,
        accountActor: &mut AccountActor,
        accountClientMessageAsk: AccountClientMsgAsk,
    ) -> Result<AccountClientMsgAnswer, String> {
        self.account_manager
            .handle_client_msg(accountActor, accountClientMessageAsk)
            .await
    }

    /// 在 AccountActor 邮箱内校验会话并将心跳转发给在线 PlayerActor
    pub async fn handle_heartbeat(
        &self,
        accountActor: &mut AccountActor,
        accountHeartbeatAsk: AccountHeartbeatAsk,
    ) -> Result<ActorAnswer, String> {
        self.account_manager
            .handle_heartbeat(accountActor, accountHeartbeatAsk)
            .await
    }
}

#[async_trait]
impl Service for AccountService {
    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }
}
