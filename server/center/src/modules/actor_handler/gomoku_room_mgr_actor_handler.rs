use crate::modules::gomoku_room_mgr::actor::{GomokuRoomMgrActorId, GomokuRoomMgrActorState};
use crate::modules::gomoku_room_mgr::manager::GomokuRoomMgrManager;
use common::actor::ActorManager;
use common::actor_static_spawn_fn;
use common::di::Injectable;
use common::service::ActorHandler;

/*
 功能：GomokuRoomMgrActor 的消息注册入口。
 */
#[derive(Default, Injectable)]
pub struct GomokuRoomMgrActorHandler;

impl ActorHandler for GomokuRoomMgrActorHandler {
    fn name(&self) -> &'static str {
        "GomokuRoomMgrActorHandler"
    }

    fn register_handlers(&self, actorManager: &ActorManager) {
        let actorBinder = actorManager.serve::<GomokuRoomMgrActorId, GomokuRoomMgrActorState>();

        /*******************非玩家请求*******************/

        //功能：（Center.GomokuMatchActor -> Center.GomokuRoomMgrActor）登记新建五子棋房间与双方玩家的内存路由索引。
        actorBinder.proto_request_spawn(actor_static_spawn_fn!(
            GomokuRoomMgrManager::handle_register
        ));

        //功能：（Game.PlayerActor / Center.CenterRpcImpl -> Center.GomokuRoomMgrActor）查询玩家当前是否处于未结束五子棋房间及所在 Room 节点。
        actorBinder.proto_request_spawn(actor_static_spawn_fn!(
            GomokuRoomMgrManager::handle_query_player
        ));

        //功能：（Room.GomokuRoomActor -> Center.GomokuRoomMgrActor）终局后清理房间与双方玩家的内存路由索引。
        actorBinder.proto_request_spawn(actor_static_spawn_fn!(
            GomokuRoomMgrManager::handle_room_finished
        ));
    }
}
