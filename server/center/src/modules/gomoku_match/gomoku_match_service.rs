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

    pub async fn join_match(
        &self,
        ask: CenterJoinGomokuMatchAsk,
    ) -> Option<CenterJoinGomokuMatchAnswer> {
        ActorManager::global()
            .call_proto::<GomokuMatchActorId, GomokuMatchActorState, _, _>(GomokuMatchActorId, ask)
            .await
    }

    pub async fn cancel_match(&self, player_id: i64) -> Option<CenterCancelGomokuMatchAnswer> {
        ActorManager::global()
            .call_proto::<GomokuMatchActorId, GomokuMatchActorState, _, _>(
                GomokuMatchActorId,
                CenterCancelGomokuMatchAsk { player_id },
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
