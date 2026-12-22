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
        let serviceDiscovery = NacosServiceDiscovery::global();
        let centerReady = !serviceDiscovery.get_nodes(NodeKind::Center).is_empty();
        let roomReady = !serviceDiscovery.get_nodes(NodeKind::Room).is_empty();
        if !centerReady || !roomReady {
            return GameAddressResponse {
                ip: None,
                port: None,
            };
        }
        match serviceDiscovery.choose_round_robin(NodeKind::Game) {
            Some(gameNodeInfo) => GameAddressResponse {
                ip: Some(gameNodeInfo.public_ip.clone()),
                port: Some(gameNodeInfo.exposed_public_port()),
            },
            None => GameAddressResponse {
                ip: None,
                port: None,
            },
        }
    }

    pub fn get_health_status(&self) -> HealthResponse {
        let serviceDiscovery = NacosServiceDiscovery::global();
        let gameCount = serviceDiscovery.get_nodes(NodeKind::Game).len();
        let centerCount = serviceDiscovery.get_nodes(NodeKind::Center).len();
        let roomCount = serviceDiscovery.get_nodes(NodeKind::Room).len();
        let statusText = if gameCount >= 1 && centerCount >= 1 && roomCount >= 1 {
            "ok"
        } else {
            "degraded"
        };
        HealthResponse {
            status: statusText.to_string(),
            game_count: gameCount,
            center_count: centerCount,
            room_count: roomCount,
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
