use crate::actor::ActorManager;
use crate::config::ConfigLoader;
use crate::context::{NodeContext, NodeId, NodeInfo, NodeKind};
use crate::di::Container;
use crate::lifecycle::ServiceLifecycle;
use crate::log::init_logging;
use crate::modules::config::{ConfigManager, ConfigService, GlobalConfigModule};
use crate::modules::event::EventService;
use crate::modules::game_time::{GameTimeOffsetManager, GameTimeService};
use crate::modules::id::IdService;
use crate::modules::rank::{RankConfigModule, RankRedisManager};
use crate::modules::room::RoomConfigModule;
use crate::modules::shop::ShopConfigModule;
use crate::mongo::{Db, GlobalDb, Mongo};
use crate::nacos::{NacosClient, NacosServiceDiscovery};
use crate::redis::RedisManager;
use crate::rpc::NodeSubscriber;
use anyhow::Result;
use std::sync::Arc;
use tracing::info;

/*
 功能：公共基座 10 步统一启动入口、启动摘要打印与逆序优雅停机编排器（统一托管 DI Container）。
 */
/// 公共基座 10 步统一启动入口与逆序优雅停机编排器（统一托管 DI Container）
pub struct CommonStart;

impl CommonStart {
    /// 一屏注册全部公共基础设施与 Luban 配置模块至 DI 容器
    pub fn register_common_beans(container: &Container) {
        let configManager = Arc::new(ConfigManager::new());
        let globalConfigModule = Arc::new(GlobalConfigModule::new());
        let shopConfigModule = Arc::new(ShopConfigModule::new());
        let rankConfigModule = Arc::new(RankConfigModule::new());
        let roomConfigModule = Arc::new(RoomConfigModule::new());

        configManager.register_module(globalConfigModule.clone());
        configManager.register_module(shopConfigModule.clone());
        configManager.register_module(rankConfigModule.clone());
        configManager.register_module(roomConfigModule.clone());

        container
            ////////// 策划配置模块（6）//////////
            .provide_raw(configManager)
            .provide_service(Arc::new(ConfigService::default()))
            .provide_raw(globalConfigModule)
            .provide_raw(shopConfigModule)
            .provide_raw(rankConfigModule)
            .provide_raw(roomConfigModule)
            ////////// 公共核心基础设施与服务（6）//////////
            .provide_raw(Arc::new(ActorManager::new()))
            .provide(Arc::new(GameTimeOffsetManager))
            .provide_raw_service(Arc::new(EventService::new()))
            .provide_service(Arc::new(GameTimeService::default()))
            .provide_raw_service(Arc::new(IdService::new()))
            .provide_raw_service(Arc::new(RankRedisManager::new()));
    }

    /// 执行节点启动前 9 步公共初始化（第 10 步接入层与注册由各节点 XxxStart 衔接）
    pub async fn start_base(nodeKind: NodeKind, nodeId: NodeId) -> Result<()> {
        let container = Container::global();

        // Step 1: 节点身份 + 日志初始化
        NodeContext::init_identity(nodeKind, nodeId);
        init_logging(NodeContext::process_name());
        info!(
            "=== 启动节点 {} (kind={}, id={}) ===",
            NodeContext::process_name(),
            nodeKind,
            nodeId
        );

        // Step 2: DI 全量自动依赖注入 + 三阶段生命周期 init（含事件订阅与协议注册校验）
        ServiceLifecycle::init(container).await?;

        // Step 3: 等待 rnacos 可达并初始化 gRPC 客户端
        NacosClient::init().await?;

        // Step 4: 加载 Luban 策划表 + net.yml -> NodeContext::init_node_info
        container.must_get::<ConfigService>().load().await?;
        let netConfig = ConfigLoader::load_net_config().await?;
        let nodeInfo = netConfig.build_node_info(nodeKind, nodeId);
        info!("当前节点网络信息: {:?}", nodeInfo);
        NodeContext::init_node_info(nodeInfo);

        // Step 5: MongoDB 连接与集合索引建立
        Mongo::init().await?;
        Db::start().await?;

        // Step 6: Redis 连接与逻辑时钟偏移恢复
        RedisManager::init().await?;
        container.must_get::<GameTimeService>().load_offset().await?;

        // Step 7: 加载/初始化全服分区码与开服时间
        GlobalDb::load().await?;

        // Step 8: 启动全集群节点发现与变更订阅
        NacosServiceDiscovery::global().start().await?;

        // Step 9: 注册全部 ActorHandler 并执行 Service::on_after_init
        ServiceLifecycle::start(container).await?;

        Ok(())
    }

    /// 在节点完成端口监听、就绪切换与 Nacos 注册后，统一打印进程启动完成摘要（对标 SimpleGoActor）
    pub fn log_node_started() {
        // 1. 采集当前节点身份、网络端口、Nacos 注册地址与 DI 装配统计
        let nodeInfo = NodeContext::self_node_info();
        let container = Container::global();
        let (nacosServer, nacosGroup) = match NacosClient::try_global() {
            Some(nacosClient) => (nacosClient.server_addr(), nacosClient.group().to_string()),
            None => ("-".to_string(), "-".to_string()),
        };

        // 2. 计算进程号与冷启动耗时，拼装结构化摘要并同时输出单行与多行可读日志
        let processId = std::process::id();
        let startupCostMs = (chrono::Utc::now().timestamp_millis() - nodeInfo.start_instant).max(0);
        let summaryText = Self::format_startup_info(
            nodeInfo,
            &nacosServer,
            &nacosGroup,
            container.bean_count(),
            container.service_count(),
            container.actor_handler_count(),
            processId,
            startupCostMs,
        );

        info!(
            kind = %nodeInfo.kind,
            nodeId = nodeInfo.node_id.id(),
            processName = %nodeInfo.process_name,
            pid = processId,
            rpcPort = nodeInfo.private_rpc_port,
            wsPort = nodeInfo.public_ws_port,
            httpPort = nodeInfo.public_http_port,
            exposedPort = nodeInfo.exposed_public_port(),
            startupCostMs = startupCostMs,
            "gameserver node started successfully"
        );
        info!("\n{}", summaryText);
    }

    /// 格式化单进程启动摘要文本（纯函数，便于多节点类型单元测试验证）
    #[allow(clippy::too_many_arguments)]
    pub fn format_startup_info(
        nodeInfo: &NodeInfo,
        nacosServer: &str,
        nacosGroup: &str,
        beanCount: usize,
        serviceCount: usize,
        actorHandlerCount: usize,
        processId: u32,
        startupCostMs: i64,
    ) -> String {
        // 1. 计算对外暴露端口并按节点类型格式化 WS / HTTP 接入端点
        let exposedPort = nodeInfo.exposed_public_port();
        let publicWsLine = if nodeInfo.public_ws_port > 0 {
            format!(
                "ws://{}:{}/ws (listenPort={}, exposedPort={}, offset={})",
                nodeInfo.public_ip,
                exposedPort,
                nodeInfo.public_ws_port,
                exposedPort,
                nodeInfo.port_offset
            )
        } else {
            "- (port=0)".to_string()
        };
        let publicHttpLine = if nodeInfo.public_http_port > 0 {
            format!(
                "http://{}:{} (listenPort={}, exposedPort={}, offset={})",
                nodeInfo.public_ip,
                exposedPort,
                nodeInfo.public_http_port,
                exposedPort,
                nodeInfo.port_offset
            )
        } else {
            "- (port=0)".to_string()
        };

        // 2. 拼装统一的多行启动信息看板
        format!(
            "==================== 节点启动完成 ({processName}) ====================\n\
             \x20 process       : {processName} (kind={kind}, nodeId={nodeId}, pid={pid})\n\
             \x20 privateRpc    : {privateIp}:{rpcPort} (port={rpcPort})\n\
             \x20 publicWs      : {publicWs}\n\
             \x20 publicHttp    : {publicHttp}\n\
             \x20 nacos         : {nacosServer} (service={serviceName}, group={nacosGroup})\n\
             \x20 diSummary     : beans={beans}, services={services}, actorHandlers={actorHandlers}\n\
             \x20 startupCost   : {costMs} ms\n\
             ==================================================================",
            processName = nodeInfo.process_name,
            kind = nodeInfo.kind,
            nodeId = nodeInfo.node_id.id(),
            pid = processId,
            privateIp = nodeInfo.private_ip,
            rpcPort = nodeInfo.private_rpc_port,
            publicWs = publicWsLine,
            publicHttp = publicHttpLine,
            nacosServer = nacosServer,
            serviceName = nodeInfo.kind.service_name(),
            nacosGroup = nacosGroup,
            beans = beanCount,
            services = serviceCount,
            actorHandlers = actorHandlerCount,
            costMs = startupCostMs,
        )
    }

    /// 优雅停机尾部清理（在各节点停完接入层、排空 Actor 与 RpcServer 后调用）
    pub async fn shutdown_base() {
        ServiceLifecycle::shutdown(Container::global()).await;
        NodeSubscriber::global().clear_all();
        info!("=== 节点 {} 已完成优雅停机 ===", NodeContext::process_name());
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn format_startup_info_covers_all_node_endpoint_shapes() {
        // 1. 验证 Game 节点包含 WS 对外端点与内部 RPC 端口
        let gameInfo = NodeInfo {
            kind: NodeKind::Game,
            node_id: NodeId::new(1),
            private_ip: "127.0.0.1".to_string(),
            private_rpc_port: 21001,
            public_ip: "127.0.0.1".to_string(),
            public_ws_port: 20001,
            public_http_port: 0,
            port_offset: 0,
            start_instant: 1000,
            process_name: "game1".to_string(),
        };
        let gameSummary = CommonStart::format_startup_info(
            &gameInfo,
            "127.0.0.1:8848",
            "DEFAULT_GROUP",
            28,
            13,
            3,
            9527,
            420,
        );
        assert!(gameSummary.contains("game1 (kind=game, nodeId=1, pid=9527)"));
        assert!(gameSummary.contains("127.0.0.1:21001"));
        assert!(gameSummary.contains("ws://127.0.0.1:20001/ws"));
        assert!(gameSummary.contains("publicHttp    : - (port=0)"));
        assert!(gameSummary.contains("beans=28, services=13, actorHandlers=3"));
        assert!(gameSummary.contains("420 ms"));

        // 2. 验证 Portal 节点包含 HTTP 对外端点与 port_offset 换算
        let portalInfo = NodeInfo {
            kind: NodeKind::Portal,
            node_id: NodeId::new(1),
            private_ip: "10.0.0.2".to_string(),
            private_rpc_port: 21000,
            public_ip: "127.0.0.1".to_string(),
            public_ws_port: 0,
            public_http_port: 20000,
            port_offset: 100,
            start_instant: 1000,
            process_name: "portal".to_string(),
        };
        let portalSummary = CommonStart::format_startup_info(
            &portalInfo,
            "rnacos:8848",
            "DEFAULT_GROUP",
            15,
            7,
            0,
            1001,
            180,
        );
        assert!(portalSummary.contains("http://127.0.0.1:20100 (listenPort=20000, exposedPort=20100, offset=100)"));
        assert!(portalSummary.contains("publicWs      : - (port=0)"));
    }
}
