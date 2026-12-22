use crate::modules::session::actor::{SessionActorId, SessionActorState};
use crate::modules::session::SessionService;
use common::actor::ActorManager;
use common::actor_fn;
use common::di::{Inject, Injectable};
use common::service::ActorHandler;

/*
 功能：SessionActor 的消息注册入口（对齐 SimpleKtActor SessionActorHandler）。
 */
#[derive(Default, Injectable)]
pub struct SessionActorHandler {
    // 会话领域服务：统一承接 SessionActor 邮箱内的连接、路由、下行写入与踢出逻辑
    #[inject]
    session_service: Inject<SessionService>,
}

impl ActorHandler for SessionActorHandler {
    fn name(&self) -> &'static str {
        "SessionActorHandler"
    }

    fn register_handlers(&self, actorManager: &ActorManager) {
        let actorBinder = actorManager.serve::<SessionActorId, SessionActorState>();

        /*******************玩家请求*******************/

        //功能：（Game.GameClientHandler -> Game.SessionActor）按消息号分流：心跳和账号登录在 Session 处理，其余已登录消息投递本机 AccountActor。
        actorBinder.proto_request(actor_fn!(self.session_service, handle_client_msg));

        /*******************非玩家请求*******************/

        //功能：（Game.GameClientHandler -> Game.SessionActor）WS RSA/AES 握手完成后创建本地会话 Actor 并持有发送句柄。
        actorBinder.proto_spawn(actor_fn!(self.session_service, handle_connected));

        //功能：（Game.AccountActor / Game.PlayerActor -> Game.SessionActor）向客户端加密 WebSocket 连接写入下行 Protobuf 消息并同步会话标识。
        actorBinder.proto_request(actor_fn!(self.session_service, handle_push));

        //功能：（Game.SessionService.GameTimeListener -> Game.SessionActor）GM 调时后向客户端推送最新逻辑时间戳。
        actorBinder.proto_request(actor_fn!(self.session_service, handle_sync_game_time));

        //功能：（Game.AccountActor -> Game.SessionActor）向客户端推送登出原因、关闭旧连接并结束会话 Actor。
        actorBinder.proto_request(actor_fn!(self.session_service, handle_kick));

        //功能：（Game.GameClientHandler -> Game.SessionActor）底层 WS 断开或超时后通知本机 AccountActor 释放账号占位。
        actorBinder.proto_request(actor_fn!(self.session_service, handle_disconnected));

        //功能：（Game.GameStart.stop -> Game.SessionActor）优雅停服时向客户端推送停服原因并关闭会话 Actor。
        actorBinder.proto_request(actor_fn!(self.session_service, handle_shutdown));
    }
}
