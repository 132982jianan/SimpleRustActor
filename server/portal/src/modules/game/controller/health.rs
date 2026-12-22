use crate::modules::game::model::HealthResponse;
use crate::modules::game::GameRouteService;
use axum::Json;
use common::di::{Container, Inject, Injectable};

/// GET /health 控制器（通过 #[inject] 自动注入 GameRouteService）
#[derive(Default, Injectable)]
pub struct HealthController {
    // Game 路由领域服务：汇总当前 Nacos 发现的 Center / Room / Game 在线节点数量
    #[inject]
    game_route_service: Inject<GameRouteService>,
}

impl HealthController {
    pub fn handle(&self) -> HealthResponse {
        self.game_route_service.get_health_status()
    }
}

pub async fn handle_health() -> Json<HealthResponse> {
    Json(Container::global().must_get::<HealthController>().handle())
}
