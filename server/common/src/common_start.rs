use crate::actor::ActorManager;
use crate::config::ConfigLoader;
use crate::context::{NodeContext, NodeId, NodeKind};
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

    /// 优雅停机尾部清理（在各节点停完接入层、排空 Actor 与 RpcServer 后调用）
    pub async fn shutdown_base() {
        ServiceLifecycle::shutdown(Container::global()).await;
        NodeSubscriber::global().clear_all();
        info!("=== 节点 {} 已完成优雅停机 ===", NodeContext::process_name());
    }
}
