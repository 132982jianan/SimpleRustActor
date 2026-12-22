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

    /// 校验核心节点就绪后按轮询策略返回可用 Game 节点的公网接入地址
    pub fn select_game_address(&self) -> GameAddressResponse {
        // 1. 校验 Center 与 Room 核心服务均已存在健康实例
        let serviceDiscovery = NacosServiceDiscovery::global();
        let centerReady = !serviceDiscovery.get_nodes(NodeKind::Center).is_empty();
        let roomReady = !serviceDiscovery.get_nodes(NodeKind::Room).is_empty();
        if !centerReady || !roomReady {
            return GameAddressResponse {
                ip: None,
                port: None,
            };
        }
        // 2. 轮询选取可用 Game 节点并返回其公网 IP 与映射端口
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

    /// 汇总当前 Nacos 中 Game/Center/Room 健康节点数并返回集群健康状态
    pub fn get_health_status(&self) -> HealthResponse {
        // 1. 从 Nacos 服务发现统计 Game、Center 与 Room 健康节点数
        let serviceDiscovery = NacosServiceDiscovery::global();
        let gameCount = serviceDiscovery.get_nodes(NodeKind::Game).len();
        let centerCount = serviceDiscovery.get_nodes(NodeKind::Center).len();
        let roomCount = serviceDiscovery.get_nodes(NodeKind::Room).len();
        // 2. 判定集群整体健康状态（ok 或 degraded）并组装响应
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
impl Service for GameRouteService {}
