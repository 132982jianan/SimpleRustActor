use crate::actor::ActorManager;
use crate::di::Container;
use anyhow::Result;
use tracing::{error, info};

/// 三阶段服务生命周期编排器（DI 全量自动注入 -> init -> actor-handler + start -> reverse shutdown）
pub struct ServiceLifecycle;

impl ServiceLifecycle {
    /// 执行全量依赖注入并按顺序调用各服务的 on_init 生命周期钩子
    pub async fn init(container: &Container) -> Result<()> {
        // 先完成全量 #[inject] 字段自动依赖注入与完整性校验
        container.inject_all()?;

        let orderedServices = container.ordered_services();
        info!(
            "开始执行 ServiceLifecycle::init，共 {} 个服务",
            orderedServices.len()
        );
        for service in orderedServices {
            info!("  [init] {}", service.name());
            service.on_init().await?;
        }
        Ok(())
    }

    /// 注册全部 ActorHandler 并按顺序调用各服务的 on_after_init 钩子
    pub async fn start(container: &Container) -> Result<()> {
        // 1. 从容器获取 ActorManager 并依次注册全部 ActorHandler
        let actorManager = container.must_get::<ActorManager>();
        let actorHandlers = container.actor_handlers();
        info!("开始注册 ActorHandler，共 {} 个处理器", actorHandlers.len());
        for actorHandler in actorHandlers {
            info!("  [actor-handler] {}", actorHandler.name());
            actorHandler.register_handlers(&actorManager);
        }

        // 2. 按服务优先级顺序执行各服务的 on_after_init 钩子
        let orderedServices = container.ordered_services();
        info!(
            "开始执行 ServiceLifecycle::start，共 {} 个服务",
            orderedServices.len()
        );
        for service in orderedServices {
            info!("  [start] {}", service.name());
            service.on_after_init().await?;
        }
        Ok(())
    }

    /// 按启动逆序执行各服务的 on_shutdown 优雅停机钩子
    pub async fn shutdown(container: &Container) {
        // 1. 获取按优先级排序的服务列表并反转顺序
        let mut reversedServices = container.ordered_services();
        reversedServices.reverse();
        info!(
            "开始逆序执行 ServiceLifecycle::shutdown，共 {} 个服务",
            reversedServices.len()
        );
        // 2. 逆序执行各服务的 on_shutdown 回调并记录异常日志
        for service in reversedServices {
            info!("  [shutdown] {}", service.name());
            if let Err(shutdownError) = service.on_shutdown().await {
                error!("服务 {} 停机回调异常: {:?}", service.name(), shutdownError);
            }
        }
    }
}
