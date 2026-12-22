use crate::modules::game::model::GameAddressResponse;
use crate::modules::game::GameRouteService;
use axum::Json;
use common::di::{Container, Inject, Injectable};

/// GET /game 控制器（通过 #[inject] 自动注入 GameRouteService）
#[derive(Default, Injectable)]
pub struct GameAddressController {
    // Game 路由领域服务：按轮询策略从 Nacos 视图选出可用 Game 节点的公网 WS 地址
    #[inject]
    game_route_service: Inject<GameRouteService>,
}

impl GameAddressController {
    pub fn handle(&self) -> GameAddressResponse {
        self.game_route_service.select_game_address()
    }
}

pub async fn handle_game_address() -> Json<GameAddressResponse> {
    Json(Container::global().must_get::<GameAddressController>().handle())
}
