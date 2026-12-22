use crate::actor::ActorManager;
use crate::di::Container;
use anyhow::Result;
use tracing::{error, info};

/// 三阶段服务生命周期编排器（DI 全量自动注入 -> init -> actor-handler + start -> reverse shutdown）
pub struct ServiceLifecycle;

impl ServiceLifecycle {
    pub async fn init(container: &Container) -> Result<()> {
        // 先完成全量 #[inject] 字段自动依赖注入与完整性校验
        container.inject_all()?;

        let services = container.ordered_services();
        info!("开始执行 ServiceLifecycle::init，共 {} 个服务", services.len());
        for svc in services {
            info!("  [init] {}", svc.name());
            svc.on_init().await?;
        }
        Ok(())
    }

    pub async fn start(container: &Container) -> Result<()> {
        let actor_manager = ActorManager::global();
        let handlers = container.actor_handlers();
        info!("开始注册 ActorHandler，共 {} 个处理器", handlers.len());
        for handler in handlers {
            info!("  [actor-handler] {}", handler.name());
            handler.register_handlers(actor_manager);
        }

        let services = container.ordered_services();
        info!("开始执行 ServiceLifecycle::start，共 {} 个服务", services.len());
        for svc in services {
            info!("  [start] {}", svc.name());
            svc.on_after_init().await?;
        }
        Ok(())
    }

    pub async fn shutdown(container: &Container) {
        let mut services = container.ordered_services();
        services.reverse();
        info!(
            "开始逆序执行 ServiceLifecycle::shutdown，共 {} 个服务",
            services.len()
        );
        for svc in services {
            info!("  [shutdown] {}", svc.name());
            if let Err(err) = svc.on_shutdown().await {
                error!("服务 {} 停机回调异常: {:?}", svc.name(), err);
            }
        }
    }
}
