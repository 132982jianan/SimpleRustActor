use crate::modules::game_time::model::UpdateGameTimeRequest;
use crate::modules::game_time::InsightTimeService;
use axum::Json;
use common::di::{Container, Inject, Injectable};
use common::modules::game_time::UpdateGameTimeResponse;

/// POST /api/game-time/update 控制器（通过 #[inject] 自动注入 InsightTimeService）
#[derive(Default, Injectable)]
pub struct UpdateTimeController {
    // 运维逻辑时钟服务：推进全服分布式逻辑时钟并广播至所有在线节点
    #[inject]
    insight_time_service: Inject<InsightTimeService>,
}

impl UpdateTimeController {
    pub async fn handle(
        &self,
        updateGameTimeRequest: UpdateGameTimeRequest,
    ) -> UpdateGameTimeResponse {
        self.insight_time_service
            .update_game_time(updateGameTimeRequest)
            .await
    }
}

pub async fn handle_update_time(
    Json(updateGameTimeRequest): Json<UpdateGameTimeRequest>,
) -> Json<UpdateGameTimeResponse> {
    Json(
        Container::global()
            .must_get::<UpdateTimeController>()
            .handle(updateGameTimeRequest)
            .await,
    )
}
