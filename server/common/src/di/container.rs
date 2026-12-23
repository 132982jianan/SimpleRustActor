use crate::service::{ActorHandler, Service};
use anyhow::{anyhow, Result};
use dashmap::DashMap;
use once_cell::sync::Lazy;
use std::any::{Any, TypeId};
use std::sync::{Arc, RwLock};
use tracing::info;

/// 支持自动字段依赖注入的 Bean Trait（通常通过 `#[derive(Injectable)]` 自动实现）
pub trait Injectable: Send + Sync + 'static {
    fn inject(&self, container: &Container) -> Result<()>;
}

struct RegisteredBean {
    type_name: &'static str,
    injectable: Arc<dyn Injectable>,
}

/// 轻量级声明式自动依赖注入容器（对标 SimpleGoActor di.Container + Java Spring 字段注入）：
/// - 各节点 `xxx_start.rs` 集中 `provide(...)` / `provide_service(...)` / `provide_actor_handler(...)` 登记全部单例；
/// - `inject_all()` / `validate_wiring()` 一次性自动完成全部 `#[inject]` 字段注入与完整性校验（支持循环依赖）；
/// - 统一托管 `Service` 三阶段有序启停与 `ActorHandler` 邮箱绑定。
pub struct Container {
    type_map: DashMap<TypeId, Arc<dyn Any + Send + Sync>>,
    beans: RwLock<Vec<RegisteredBean>>,
    services: RwLock<Vec<Arc<dyn Service>>>,
    actor_handlers: RwLock<Vec<Arc<dyn ActorHandler>>>,
}

static GLOBAL_CONTAINER: Lazy<Container> = Lazy::new(Container::new);

impl Container {
    pub fn new() -> Self {
        Self {
            type_map: DashMap::new(),
            beans: RwLock::new(Vec::new()),
            services: RwLock::new(Vec::new()),
            actor_handlers: RwLock::new(Vec::new()),
        }
    }

    pub fn global() -> &'static Self {
        &GLOBAL_CONTAINER
    }

    fn insert_bean<T: Send + Sync + 'static>(&self, beanInstance: Arc<T>) {
        let beanTypeId = TypeId::of::<T>();
        if self.type_map.contains_key(&beanTypeId) {
            panic!("di: 重复注册单例 Bean: {}", std::any::type_name::<T>());
        }
        self.type_map.insert(beanTypeId, beanInstance);
    }

    /// 注册无需字段注入的基础单例（如 ConfigModule、纯配置快照等）
    pub fn provide_raw<T: Send + Sync + 'static>(&self, beanInstance: Arc<T>) -> &Self {
        self.insert_bean(beanInstance);
        self
    }

    /// 注册支持 `#[inject]` 自动字段注入的普通 Bean（Manager / Controller / RpcImpl 等）
    pub fn provide<T: Injectable>(&self, beanInstance: Arc<T>) -> &Self {
        self.insert_bean(beanInstance.clone());
        self.beans.write().unwrap().push(RegisteredBean {
            type_name: std::any::type_name::<T>(),
            injectable: beanInstance,
        });
        self
    }

    /// 注册带三阶段生命周期且支持 `#[inject]` 自动字段注入的 Service Bean
    pub fn provide_service<T: Service + Injectable>(&self, serviceInstance: Arc<T>) -> &Self {
        self.insert_bean(serviceInstance.clone());
        self.beans.write().unwrap().push(RegisteredBean {
            type_name: std::any::type_name::<T>(),
            injectable: serviceInstance.clone(),
        });
        self.services.write().unwrap().push(serviceInstance);
        self
    }

    /// 注册无外部依赖的纯基础设施 Service Bean
    pub fn provide_raw_service<T: Service>(&self, serviceInstance: Arc<T>) -> &Self {
        self.insert_bean(serviceInstance.clone());
        self.services.write().unwrap().push(serviceInstance);
        self
    }

    /// 注册支持 `#[inject]` 自动字段注入的 ActorHandler Bean
    pub fn provide_actor_handler<T: ActorHandler + Injectable>(
        &self,
        actorHandlerInstance: Arc<T>,
    ) -> &Self {
        self.insert_bean(actorHandlerInstance.clone());
        self.beans.write().unwrap().push(RegisteredBean {
            type_name: std::any::type_name::<T>(),
            injectable: actorHandlerInstance.clone(),
        });
        self.actor_handlers
            .write()
            .unwrap()
            .push(actorHandlerInstance);
        self
    }

    /// 注册额外的非容器注册单例并立即对其执行字段注入（适用于 RequestHandler 等只读组件）
    pub fn register_injectable<T: Injectable>(&self, injectableInstance: Arc<T>) -> &Self {
        self.beans.write().unwrap().push(RegisteredBean {
            type_name: std::any::type_name::<T>(),
            injectable: injectableInstance,
        });
        self
    }

    /// 按类型解析已注册 Bean
    pub fn resolve<T: Send + Sync + 'static>(&self) -> Result<Arc<T>> {
        let beanEntry = self
            .type_map
            .get(&TypeId::of::<T>())
            .ok_or_else(|| anyhow!("missing bean of type {}", std::any::type_name::<T>()))?;
        beanEntry
            .value()
            .clone()
            .downcast::<T>()
            .map_err(|_| anyhow!("type mismatch for bean {}", std::any::type_name::<T>()))
    }

    /// 强获取已注册 Bean（未注册则 panic）
    pub fn must_get<T: Send + Sync + 'static>(&self) -> Arc<T> {
        self.resolve::<T>()
            .unwrap_or_else(|resolveError| panic!("di: {resolveError}"))
    }

    /// 扫描全部已注册 Bean 并一次性执行 `#[inject]` 自动依赖注入与完整性校验
    pub fn inject_all(&self) -> Result<()> {
        let registeredBeans = self.beans.read().unwrap();
        for registeredBean in registeredBeans.iter() {
            registeredBean
                .injectable
                .inject(self)
                .map_err(|injectError| {
                    anyhow!(
                        "Bean {} 依赖注入失败: {injectError}",
                        registeredBean.type_name
                    )
                })?;
        }
        info!(
            "DI 容器全量自动依赖注入与装配校验通过，共装配 {} 个 Injectable Bean",
            registeredBeans.len()
        );
        Ok(())
    }

    /// 供单元测试调用的纯装配校验入口（不启动网络与数据库）
    pub fn validate_wiring(&self) -> Result<()> {
        self.inject_all()
    }

    pub fn ordered_services(&self) -> Vec<Arc<dyn Service>> {
        let mut serviceList = self.services.read().unwrap().clone();
        serviceList.sort_by_key(|service| service.order());
        serviceList
    }

    pub fn actor_handlers(&self) -> Vec<Arc<dyn ActorHandler>> {
        self.actor_handlers.read().unwrap().clone()
    }

    /// 返回当前 DI 容器已注册的全部单例 Bean 总数
    pub fn bean_count(&self) -> usize {
        self.type_map.len()
    }

    /// 返回当前 DI 容器托管的生命周期 Service 总数
    pub fn service_count(&self) -> usize {
        self.services.read().unwrap().len()
    }

    /// 返回当前 DI 容器注册的 ActorHandler 总数
    pub fn actor_handler_count(&self) -> usize {
        self.actor_handlers.read().unwrap().len()
    }
}

impl Default for Container {
    fn default() -> Self {
        Self::new()
    }
}
