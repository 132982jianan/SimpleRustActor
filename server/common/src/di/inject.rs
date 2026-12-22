use crate::di::Container;
use anyhow::{anyhow, Result};
use std::ops::Deref;
use std::sync::{Arc, OnceLock};

/// DI 容器字段注入槽位统一接口（由 `#[derive(Injectable)]` 自动调用）
pub trait InjectSlot {
    fn inject_from(&self, container: &Container, owner: &str, field: &str) -> Result<()>;
}

/// 必填依赖注入句柄（零 unsafe，基于 `OnceLock<Arc<T>>`，实现 `Deref<Target = T>`）
/// - 启动期由 `Container::inject_all()` 自动装配，缺依赖直接阻断启动；
/// - 单元测试可通过 `Inject::with(mock)` 预先填入 Mock，容器不会覆盖已赋值槽位。
pub struct Inject<T: Send + Sync + 'static> {
    slot: OnceLock<Arc<T>>,
}

impl<T: Send + Sync + 'static> Inject<T> {
    pub fn new() -> Self {
        Self {
            slot: OnceLock::new(),
        }
    }

    /// 供单元测试手动注入 Mock 实例
    pub fn with(instance: Arc<T>) -> Self {
        let cell = OnceLock::new();
        let _ = cell.set(instance);
        Self { slot: cell }
    }

    pub fn is_injected(&self) -> bool {
        self.slot.get().is_some()
    }

    pub fn arc(&self) -> Arc<T> {
        self.slot
            .get()
            .unwrap_or_else(|| {
                panic!(
                    "DI 依赖尚未注入: {}（请检查是否已在节点 xxx_start.rs 注册并执行 container.inject_all()）",
                    std::any::type_name::<T>()
                )
            })
            .clone()
    }
}

impl<T: Send + Sync + 'static> Default for Inject<T> {
    fn default() -> Self {
        Self::new()
    }
}

impl<T: Send + Sync + 'static> Clone for Inject<T> {
    fn clone(&self) -> Self {
        let cell = OnceLock::new();
        if let Some(instance) = self.slot.get() {
            let _ = cell.set(instance.clone());
        }
        Self { slot: cell }
    }
}

impl<T: Send + Sync + 'static> std::fmt::Debug for Inject<T> {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(
            formatter,
            "Inject<{}>(injected={})",
            std::any::type_name::<T>(),
            self.is_injected()
        )
    }
}

impl<T: Send + Sync + 'static> Deref for Inject<T> {
    type Target = T;

    fn deref(&self) -> &Self::Target {
        self.slot.get().unwrap_or_else(|| {
            panic!(
                "DI 依赖尚未注入: {}（请检查是否已在节点 xxx_start.rs 注册并执行 container.inject_all()）",
                std::any::type_name::<T>()
            )
        })
    }
}

impl<T: Send + Sync + 'static> InjectSlot for Inject<T> {
    fn inject_from(&self, container: &Container, owner: &str, field: &str) -> Result<()> {
        if self.slot.get().is_some() {
            return Ok(());
        }
        let dependency = container
            .resolve::<T>()
            .map_err(|error| anyhow!("di: 注入 {owner}.{field} 失败: {error}"))?;
        let _ = self.slot.set(dependency);
        Ok(())
    }
}

/// 可选依赖注入句柄（容器中不存在该类型时保持 None，不阻断启动）
pub struct OptionalInject<T: Send + Sync + 'static> {
    slot: OnceLock<Arc<T>>,
}

impl<T: Send + Sync + 'static> OptionalInject<T> {
    pub fn new() -> Self {
        Self {
            slot: OnceLock::new(),
        }
    }

    pub fn with(instance: Arc<T>) -> Self {
        let cell = OnceLock::new();
        let _ = cell.set(instance);
        Self { slot: cell }
    }

    pub fn get(&self) -> Option<&T> {
        self.slot.get().map(|instance| instance.as_ref())
    }

    pub fn arc(&self) -> Option<Arc<T>> {
        self.slot.get().cloned()
    }
}

impl<T: Send + Sync + 'static> Default for OptionalInject<T> {
    fn default() -> Self {
        Self::new()
    }
}

impl<T: Send + Sync + 'static> InjectSlot for OptionalInject<T> {
    fn inject_from(&self, container: &Container, _owner: &str, _field: &str) -> Result<()> {
        if self.slot.get().is_some() {
            return Ok(());
        }
        if let Ok(dependency) = container.resolve::<T>() {
            let _ = self.slot.set(dependency);
        }
        Ok(())
    }
}
