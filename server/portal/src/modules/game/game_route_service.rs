use crate::modules::game::model::{GameAddressResponse, HealthResponse};
use async_trait::async_trait;
use common::context::NodeKind;
use common::nacos::NacosServiceDiscovery;
use common::service::Service;

/// Portal 入口路由服务（校验 game/center/room 就绪并轮询返回可用 Game 地址）
pub struct GameRouteService;

impl GameRouteService {
    pub fn new() -> Self {
        Self
    }

    pub fn select_game_address(&self) -> GameAddressResponse {
        let discovery = NacosServiceDiscovery::global();
        let center_ok = !discovery.get_nodes(NodeKind::Center).is_empty();
        let room_ok = !discovery.get_nodes(NodeKind::Room).is_empty();
        if !center_ok || !room_ok {
            return GameAddressResponse {
                ip: None,
                port: None,
            };
        }
        match discovery.choose_round_robin(NodeKind::Game) {
            Some(node) => GameAddressResponse {
                ip: Some(node.public_ip.clone()),
                port: Some(node.exposed_public_port()),
            },
            None => GameAddressResponse {
                ip: None,
                port: None,
            },
        }
    }

    pub fn get_health_status(&self) -> HealthResponse {
        let discovery = NacosServiceDiscovery::global();
        let game_count = discovery.get_nodes(NodeKind::Game).len();
        let center_count = discovery.get_nodes(NodeKind::Center).len();
        let room_count = discovery.get_nodes(NodeKind::Room).len();
        let status = if game_count >= 1 && center_count >= 1 && room_count >= 1 {
            "ok"
        } else {
            "degraded"
        };
        HealthResponse {
            status: status.to_string(),
            game_count,
            center_count,
            room_count,
        }
    }
}

impl Default for GameRouteService {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for GameRouteService {
    fn name(&self) -> &'static str {
        "GameRouteService"
    }
}
