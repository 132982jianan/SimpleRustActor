use crate::modules::gomoku_room_mgr::actor::{GomokuRoomMgrActorId, GomokuRoomMgrActorState};
use crate::modules::gomoku_room_mgr::manager::GomokuRoomMgrManager;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::service::ActorHandler;

/*
 功能：GomokuRoomMgrActor 的消息注册入口。
 */
#[derive(Default, Injectable)]
pub struct GomokuRoomMgrActorHandler {
    // 房间路由管理器：执行新建房间登记、玩家活跃房间查询与终局路由索引清理逻辑
    #[inject]
    gomoku_room_mgr_manager: Inject<GomokuRoomMgrManager>,
}

impl ActorHandler for GomokuRoomMgrActorHandler {
    fn register_handlers(&self, actorManager: &ActorManager) {
        let actorBinder = actorManager.serve::<GomokuRoomMgrActorId, GomokuRoomMgrActorState>();

        /*******************非玩家请求*******************/

        //功能：（Center.GomokuMatchActor -> Center.GomokuRoomMgrActor）登记新建五子棋房间与双方玩家的内存路由索引。
        let registerRoomManager = self.gomoku_room_mgr_manager.arc();
        actorBinder.proto_request_spawn(move |gomokuRoomMgrActor, registerAsk, _spawning| {
            let roomManager = registerRoomManager.clone();
            Box::pin(async move {
                roomManager
                    .handle_register(gomokuRoomMgrActor, registerAsk)
                    .await
            })
        });

        //功能：（Game.PlayerActor / Center.CenterRpcImpl -> Center.GomokuRoomMgrActor）查询玩家当前是否处于未结束五子棋房间及所在 Room 节点。
        let queryRoomManager = self.gomoku_room_mgr_manager.arc();
        actorBinder.proto_request_spawn(move |gomokuRoomMgrActor, queryAsk, _spawning| {
            let roomManager = queryRoomManager.clone();
            Box::pin(async move {
                roomManager
                    .handle_query_player(gomokuRoomMgrActor, queryAsk)
                    .await
            })
        });

        //功能：（Room.GomokuRoomActor -> Center.GomokuRoomMgrActor）终局后清理房间与双方玩家的内存路由索引。
        let finishedRoomManager = self.gomoku_room_mgr_manager.arc();
        actorBinder.proto_request_spawn(move |gomokuRoomMgrActor, finishedAsk, _spawning| {
            let roomManager = finishedRoomManager.clone();
            Box::pin(async move {
                roomManager
                    .handle_room_finished(gomokuRoomMgrActor, finishedAsk)
                    .await
            })
        });
    }
}
