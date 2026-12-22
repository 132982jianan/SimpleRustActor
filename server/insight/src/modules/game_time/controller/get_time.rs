use crate::modules::game_time::model::GameTimeResponse;
use crate::modules::game_time::InsightTimeService;
use axum::Json;
use common::di::{Container, Inject, Injectable};

/// GET /api/game-time 控制器（通过 #[inject] 自动注入 InsightTimeService）
#[derive(Default, Injectable)]
pub struct GetTimeController {
    // 运维逻辑时钟服务：读取全服当前物理时间、逻辑时间偏移量与逻辑时间
    #[inject]
    insight_time_service: Inject<InsightTimeService>,
}

impl GetTimeController {
    pub fn handle(&self) -> GameTimeResponse {
        self.insight_time_service.get_game_time()
    }
}

pub async fn handle_get_time() -> Json<GameTimeResponse> {
    Json(Container::global().must_get::<GetTimeController>().handle())
}
