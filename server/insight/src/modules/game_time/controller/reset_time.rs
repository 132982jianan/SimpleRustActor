use crate::modules::game_time::model::{GameTimeOperation, UpdateGameTimeRequest};
use crate::modules::game_time::InsightTimeService;
use axum::Json;
use common::di::{Container, Inject, Injectable};
use common::modules::game_time::UpdateGameTimeResponse;

/// POST /api/game-time/reset 控制器（通过 #[inject] 自动注入 InsightTimeService）
#[derive(Default, Injectable)]
pub struct ResetTimeController {
    // 运维逻辑时钟服务：归零前触发 Center 清理过期棋谱并全服重置逻辑时钟偏移
    #[inject]
    insight_time_service: Inject<InsightTimeService>,
}

impl ResetTimeController {
    pub async fn handle(&self) -> UpdateGameTimeResponse {
        self.insight_time_service
            .update_game_time(UpdateGameTimeRequest {
                operation: GameTimeOperation::Reset.as_str().to_string(),
                target_time_millis: None,
                delta_hours: None,
            })
            .await
    }
}

pub async fn handle_reset_time() -> Json<UpdateGameTimeResponse> {
    Json(
        Container::global()
            .must_get::<ResetTimeController>()
            .handle()
            .await,
    )
}
