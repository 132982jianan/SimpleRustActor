use crate::modules::gomoku_match::actor::{GomokuMatchActorId, GomokuMatchActorState};
use async_trait::async_trait;
use common::actor::ActorManager;
use common::proto::rpc::{
    CenterCancelGomokuMatchAnswer, CenterCancelGomokuMatchAsk, CenterJoinGomokuMatchAnswer,
    CenterJoinGomokuMatchAsk,
};
use common::service::Service;

/// 五子棋匹配领域服务（对外唯一入口）
pub struct GomokuMatchService;

impl GomokuMatchService {
    pub fn new() -> Self {
        Self
    }

    /// 调用 GomokuMatchActor 执行玩家加入五子棋快速匹配队列
    pub async fn call_gomoku_match_actor_join(
        &self,
        centerJoinGomokuMatchAsk: CenterJoinGomokuMatchAsk,
    ) -> Option<CenterJoinGomokuMatchAnswer> {
        ActorManager::global()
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
        ActorManager::global()
            .call_proto::<GomokuMatchActorId, GomokuMatchActorState, _, _>(
                GomokuMatchActorId,
                CenterCancelGomokuMatchAsk {
                    player_id: playerId,
                },
            )
            .await
    }
}

impl Default for GomokuMatchService {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for GomokuMatchService {
    fn name(&self) -> &'static str {
        "GomokuMatchService"
    }
}
