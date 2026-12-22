use crate::modules::gomoku::actor::{GomokuRoomActorId, GomokuRoomActorState};
use crate::modules::gomoku::manager::GomokuRoomManager;
use common::actor::ActorManager;
use common::actor_fn;
use common::di::{Inject, Injectable};
use common::service::ActorHandler;

/*
 功能：GomokuRoomActor 的消息注册入口。
 */
#[derive(Default, Injectable)]
pub struct GomokuRoomActorHandler {
    // 五子棋纯内存房间管理器：处理建房、重连、离线、落子、认输、求和、房聊与停服逻辑
    #[inject]
    gomoku_room_manager: Inject<GomokuRoomManager>,
}

impl ActorHandler for GomokuRoomActorHandler {
    fn name(&self) -> &'static str {
        "GomokuRoomActorHandler"
    }

    fn register_handlers(&self, actorManager: &ActorManager) {
        let actorBinder = actorManager.serve::<GomokuRoomActorId, GomokuRoomActorState>();

        /*******************玩家请求*******************/

        //功能：（Game.PlayerActor -> Room.GomokuRoomActor）读取五子棋房间聊天历史。
        actorBinder.proto_request(actor_fn!(self.gomoku_room_manager, handle_chat_history));

        //功能：（Game.PlayerActor -> Room.GomokuRoomActor）发送五子棋房间聊天消息。
        actorBinder.proto_request(actor_fn!(self.gomoku_room_manager, handle_chat_send));

        //功能：（Game.PlayerActor -> Room.GomokuRoomActor）发起求和。
        actorBinder.proto_request(actor_fn!(self.gomoku_room_manager, handle_draw_offer));

        //功能：（Game.PlayerActor -> Room.GomokuRoomActor）回应求和。
        actorBinder.proto_request(actor_fn!(self.gomoku_room_manager, handle_draw_respond));

        //功能：（Game.PlayerActor -> Room.GomokuRoomActor）落子。
        actorBinder.proto_request(actor_fn!(self.gomoku_room_manager, handle_move));

        //功能：（Game.PlayerActor -> Room.GomokuRoomActor）认输。
        actorBinder.proto_request(actor_fn!(self.gomoku_room_manager, handle_resign));

        /*******************非玩家请求*******************/

        //功能：（Center.GomokuMatchActor -> Room.GomokuRoomActor）创建五子棋对局 Actor，初始化棋盘、双方玩家和执棋顺序。
        actorBinder.proto_spawn(actor_fn!(self.gomoku_room_manager, handle_create));

        //功能：（Game.PlayerActor -> Room.GomokuRoomActor）恢复玩家在房间的在线状态和 Game 路由，向重连客户端发送全量对局快照。
        actorBinder.proto_request(actor_fn!(self.gomoku_room_manager, handle_reconnect));

        //功能：（Game.PlayerActor / Center.CenterRpcImpl -> Room.GomokuRoomActor）标记玩家离线并通知对手，保留纯内存对局供重连。
        actorBinder.proto_request(actor_fn!(self.gomoku_room_manager, handle_offline));

        //功能：（Room.RoomStart.stop -> Room.GomokuRoomActor）关闭本五子棋房间 Actor，结束其邮箱处理。
        actorBinder.proto_request(actor_fn!(self.gomoku_room_manager, handle_shutdown));
    }
}
