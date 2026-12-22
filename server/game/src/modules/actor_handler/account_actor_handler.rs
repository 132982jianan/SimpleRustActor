use crate::modules::account::actor::{AccountActorId, AccountActorState};
use crate::modules::account::manager::AccountManager;
use common::actor::ActorManager;
use common::{actor_fn, actor_spawn_fn};
use common::di::{Inject, Injectable};
use common::service::ActorHandler;

/*
 功能：AccountActor 的消息注册入口。
 */
#[derive(Default, Injectable)]
pub struct AccountActorHandler {
    // 账号核心管理器：处理跨服原子占位登录、顶号互踢、登出释放与上行消息路由
    #[inject]
    account_manager: Inject<AccountManager>,
}

impl ActorHandler for AccountActorHandler {
    fn name(&self) -> &'static str {
        "AccountActorHandler"
    }

    fn register_handlers(&self, manager: &ActorManager) {
        let binder = manager.serve::<AccountActorId, AccountActorState>();

        /*******************玩家请求*******************/

        //功能：（Game.SessionActor -> Game.AccountActor）转发账号阶段与角色阶段的客户端上行业务消息。
        binder.proto_request(actor_fn!(self.account_manager, handle_client_msg));

        /*******************非玩家请求*******************/

        //功能：（Game.SessionActor -> Game.AccountActor）执行本服防重与跨服 MongoDB 原子账号占位。
        binder.proto_request_spawn(actor_spawn_fn!(self.account_manager, handle_login));

        //功能：（Game.GameRpcImpl -> Game.AccountActor）响应跨服互踢请求，踢出旧连接、登出角色并释放占位。
        binder.proto_request(actor_fn!(self.account_manager, handle_kick));

        //功能：（Game.SessionActor -> Game.AccountActor）响应会话断开或停服登出，通知角色存盘并释放账号占位。
        binder.proto_request(actor_fn!(self.account_manager, handle_logout));

        //功能：（Game.SessionActor -> Game.AccountActor）转发客户端心跳至在线 PlayerActor 驱动跨天检查。
        binder.proto_request(actor_fn!(self.account_manager, handle_heartbeat));
    }
}
