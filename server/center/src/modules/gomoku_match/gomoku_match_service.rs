use crate::modules::gomoku_match::actor::{GomokuMatchActorId, GomokuMatchActorState};
use async_trait::async_trait;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::proto::rpc::{
    CenterCancelGomokuMatchAnswer, CenterCancelGomokuMatchAsk, CenterJoinGomokuMatchAnswer,
    CenterJoinGomokuMatchAsk,
};
use common::service::Service;

/// 五子棋匹配领域服务（对外唯一入口）
#[derive(Default, Injectable)]
pub struct GomokuMatchService {
    // 组合式 Actor 管理器：向全局单例 GomokuMatchActor 串行派发匹配入队与取消排队消息
    #[inject]
    actor_manager: Inject<ActorManager>,
}

impl GomokuMatchService {
    /// 调用 GomokuMatchActor 执行玩家加入五子棋快速匹配队列
    pub async fn call_gomoku_match_actor_join(
        &self,
        centerJoinGomokuMatchAsk: CenterJoinGomokuMatchAsk,
    ) -> Option<CenterJoinGomokuMatchAnswer> {
        self.actor_manager
            .call_proto::<GomokuMatchActorId, GomokuMatchActorState, _, _>(
                GomokuMatchActorId,
                centerJoinGomokuMatchAsk,
            )
            .await
    }

    /// 调用 GomokuMatchActor 执行玩家取消五子棋匹配排队
    pub async fn call_gomoku_match_actor_cancel(
        &self,
        playerId: i64,
    ) -> Option<CenterCancelGomokuMatchAnswer> {
        self.actor_manager
            .call_proto::<GomokuMatchActorId, GomokuMatchActorState, _, _>(
                GomokuMatchActorId,
                CenterCancelGomokuMatchAsk {
                    player_id: playerId,
                },
            )
            .await
    }
}

#[async_trait]
impl Service for GomokuMatchService {}
