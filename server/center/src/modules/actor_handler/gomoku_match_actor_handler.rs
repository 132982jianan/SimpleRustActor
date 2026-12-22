use crate::modules::gomoku_match::actor::{GomokuMatchActorId, GomokuMatchActorState};
use crate::modules::gomoku_match::manager::GomokuMatchManager;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::service::ActorHandler;

/*
 功能：GomokuMatchActor 的消息注册入口。
 */
#[derive(Default, Injectable)]
pub struct GomokuMatchActorHandler {
    // 五子棋匹配队列管理器：执行 FIFO 匹配入队、取消与双人成局建房逻辑
    #[inject]
    gomoku_match_manager: Inject<GomokuMatchManager>,
}

impl ActorHandler for GomokuMatchActorHandler {
    fn name(&self) -> &'static str {
        "GomokuMatchActorHandler"
    }

    fn register_handlers(&self, actorManager: &ActorManager) {
        let actorBinder = actorManager.serve::<GomokuMatchActorId, GomokuMatchActorState>();

        /*******************玩家请求*******************/

        //功能：（Game.PlayerActor -> Center.GomokuMatchActor）加入五子棋 FIFO 快速匹配队列，满 2 人自动轮询 Room 建房。
        let joinMatchManager = self.gomoku_match_manager.arc();
        actorBinder.proto_request_spawn(move |gomokuMatchActor, joinMatchAsk, _spawning| {
            let matchManager = joinMatchManager.clone();
            Box::pin(async move {
                matchManager
                    .handle_join(gomokuMatchActor, joinMatchAsk)
                    .await
            })
        });

        //功能：（Game.PlayerActor / Center.CenterRpcImpl -> Center.GomokuMatchActor）取消五子棋匹配队列，确认移出后返回退豆标识。
        let cancelMatchManager = self.gomoku_match_manager.arc();
        actorBinder.proto_request_spawn(move |gomokuMatchActor, cancelMatchAsk, _spawning| {
            let matchManager = cancelMatchManager.clone();
            Box::pin(async move {
                matchManager
                    .handle_cancel(gomokuMatchActor, cancelMatchAsk)
                    .await
            })
        });
    }
}
