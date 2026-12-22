use crate::modules::account::actor::{AccountActorId, AccountActorState};
use crate::modules::account::AccountService;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::service::ActorHandler;
use common::{actor_fn, actor_spawn_fn};

/*
 功能：AccountActor 的消息注册入口（对齐 SimpleKtActor AccountActorHandler）。
 */
#[derive(Default, Injectable)]
pub struct AccountActorHandler {
    // 账号领域服务：统一承接 AccountActor 邮箱内的原子占位登录、互踢、登出与上行路由
    #[inject]
    account_service: Inject<AccountService>,
}

impl ActorHandler for AccountActorHandler {
    fn name(&self) -> &'static str {
        "AccountActorHandler"
    }

    fn register_handlers(&self, actorManager: &ActorManager) {
        let actorBinder = actorManager.serve::<AccountActorId, AccountActorState>();

        /*******************玩家请求*******************/

        //功能：（Game.SessionActor -> Game.AccountActor）为登录账号原子占位并绑定本地会话，重复登录时处理旧会话。
        actorBinder.proto_request_spawn(actor_spawn_fn!(self.account_service, handle_login));

        //功能：（Game.SessionActor -> Game.AccountActor）处理选服和角色登录，并将已登录角色的业务消息投递给 PlayerActor。
        actorBinder.proto_request(actor_fn!(self.account_service, handle_client_msg));

        /*******************非玩家请求*******************/

        //功能：（Game.SessionActor -> Game.AccountActor）核对会话 ID 后将心跳转发至在线 PlayerActor。
        actorBinder.proto_request(actor_fn!(self.account_service, handle_heartbeat));

        //功能：（Game.SessionActor -> Game.AccountActor）核对本地会话 ID，释放对应账号占位并通知玩家下线。
        actorBinder.proto_request(actor_fn!(self.account_service, handle_logout));

        //功能：（新 Game.AccountActor -> 旧 Game.AccountActor，或本机 GameStart.stop -> Game.AccountActor）清理旧账号会话和占位，并通知 SessionActor 踢下旧连接。
        actorBinder.proto_request(actor_fn!(self.account_service, handle_kick));
    }
}
