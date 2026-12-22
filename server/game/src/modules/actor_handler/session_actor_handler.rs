use crate::modules::session::actor::{SessionActorId, SessionActorState};
use crate::modules::session::manager::SessionManager;
use common::actor::ActorManager;
use common::actor_fn;
use common::di::{Inject, Injectable};
use common::service::ActorHandler;

/*
 功能：SessionActor 的消息注册入口。
 */
#[derive(Default, Injectable)]
pub struct SessionActorHandler {
    // 会话核心管理器：处理 WS 建连、上行协议分发、下行写入、顶号踢出与停服收敛
    #[inject]
    session_manager: Inject<SessionManager>,
}

impl ActorHandler for SessionActorHandler {
    fn name(&self) -> &'static str {
        "SessionActorHandler"
    }

    fn register_handlers(&self, manager: &ActorManager) {
        let binder = manager.serve::<SessionActorId, SessionActorState>();

        /*******************玩家请求*******************/

        //功能：（Game.GameClientHandler -> Game.SessionActor）分发客户端解密后的上行消息（Session 阶段直接处理，其余转发 AccountActor）。
        binder.proto_request(actor_fn!(self.session_manager, handle_client_msg));

        /*******************非玩家请求*******************/

        //功能：（Game.GameClientHandler -> Game.SessionActor）WS RSA/AES 握手完成后创建会话 Actor 并持有发送句柄。
        binder.proto_spawn(actor_fn!(self.session_manager, handle_connected));

        //功能：（Game.AccountActor / Game.PlayerActor -> Game.SessionActor）向客户端加密 WebSocket 连接写入下行 Protobuf 消息。
        binder.proto_request(actor_fn!(self.session_manager, handle_push));

        //功能：（Game.SessionService.GameTimeListener -> Game.SessionActor）GM 调时后向客户端推送最新逻辑时间戳。
        binder.proto_request(actor_fn!(self.session_manager, handle_sync_game_time));

        //功能：（Game.AccountActor -> Game.SessionActor）顶号互踢时下发 AccountLogoutPush 并主动关闭旧连接。
        binder.proto_request(actor_fn!(self.session_manager, handle_kick));

        //功能：（Game.GameClientHandler -> Game.SessionActor）底层 WS 断开或超时后通知 AccountActor 执行登出存盘。
        binder.proto_request(actor_fn!(self.session_manager, handle_disconnected));

        //功能：（Game.GameStart.stop -> Game.SessionActor）优雅停服时广播通知在线玩家下线、强制存盘并关闭连接。
        binder.proto_request(actor_fn!(self.session_manager, handle_shutdown));
    }
}
