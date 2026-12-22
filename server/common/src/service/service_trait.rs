use crate::actor::ActorManager;
use anyhow::Result;
use async_trait::async_trait;

/// 服务初始化与启动优先级（数值越小越先初始化、越晚停机）
#[derive(Clone, Copy, Debug, Eq, PartialEq, Ord, PartialOrd)]
pub enum ServiceOrder {
    Config = 10,
    Event = 20,
    Core = 30,
    Default = 100,
}

/// 节点模块化服务三阶段生命周期接口
#[async_trait]
pub trait Service: Send + Sync + 'static {
    fn name(&self) -> &'static str {
        let fullTypeName = std::any::type_name_of_val(self);
        fullTypeName.rsplit("::").next().unwrap_or(fullTypeName)
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Default
    }

    async fn on_init(&self) -> Result<()> {
        Ok(())
    }

    async fn on_after_init(&self) -> Result<()> {
        Ok(())
    }

    async fn on_shutdown(&self) -> Result<()> {
        Ok(())
    }
}

/// 业务 Actor 处理器注册接口（在 ServiceLifecycle::start 阶段自动注册至 ActorManager）
pub trait ActorHandler: Send + Sync + 'static {
    fn name(&self) -> &'static str {
        let fullTypeName = std::any::type_name_of_val(self);
        fullTypeName.rsplit("::").next().unwrap_or(fullTypeName)
    }

    fn register_handlers(&self, manager: &ActorManager);
}
