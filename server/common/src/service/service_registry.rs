use crate::service::{ActorHandler, Service};
use dashmap::DashMap;
use once_cell::sync::Lazy;
use std::any::{Any, TypeId};
use std::sync::{Arc, RwLock};

/// 全局类型化单例服务注册表（替代 JVM 反射扫描，编译期安全且零裁剪风险）
pub struct ServiceRegistry {
    singletons: DashMap<TypeId, Arc<dyn Any + Send + Sync>>,
    services: RwLock<Vec<Arc<dyn Service>>>,
    actor_handlers: RwLock<Vec<Arc<dyn ActorHandler>>>,
}

static GLOBAL_REGISTRY: Lazy<ServiceRegistry> = Lazy::new(ServiceRegistry::new);

impl ServiceRegistry {
    pub fn new() -> Self {
        Self {
            singletons: DashMap::new(),
            services: RwLock::new(Vec::new()),
            actor_handlers: RwLock::new(Vec::new()),
        }
    }

    /// 获取全局单例服务注册表实例
    pub fn global() -> &'static Self {
        &GLOBAL_REGISTRY
    }

    /// 注册普通单例（不参与三阶段生命周期）
    pub fn register_singleton<T: Send + Sync + 'static>(&self, instance: Arc<T>) {
        let typeId = TypeId::of::<T>();
        if self.singletons.contains_key(&typeId) {
            panic!("重复注册单例类型: {}", std::any::type_name::<T>());
        }
        self.singletons.insert(typeId, instance);
    }

    /// 注册带三阶段生命周期的 Service 单例
    pub fn register_service<T: Service>(&self, instance: Arc<T>) {
        let typeId = TypeId::of::<T>();
        if self.singletons.contains_key(&typeId) {
            panic!("重复注册服务类型: {}", std::any::type_name::<T>());
        }
        self.singletons.insert(typeId, instance.clone());
        self.services.write().unwrap().push(instance);
    }

    /// 注册 ActorHandler（在节点启动期统一挂载邮箱处理器）
    pub fn register_actor_handler<T: ActorHandler>(&self, actorHandler: Arc<T>) {
        self.actor_handlers.write().unwrap().push(actorHandler);
    }

    /// 按类型获取已注册单例（未注册直接 panic，保障启动期暴露装配问题）
    pub fn get<T: Send + Sync + 'static>(&self) -> Arc<T> {
        self.try_get::<T>()
            .unwrap_or_else(|| panic!("未找到已注册服务单例: {}", std::any::type_name::<T>()))
    }

    /// 按类型尝试获取已注册的服务单例，未注册时返回 None
    pub fn try_get<T: Send + Sync + 'static>(&self) -> Option<Arc<T>> {
        let entry = self.singletons.get(&TypeId::of::<T>())?;
        entry.value().clone().downcast::<T>().ok()
    }

    /// 返回按初始化优先级排序的全部生命周期服务列表
    pub fn ordered_services(&self) -> Vec<Arc<dyn Service>> {
        let mut serviceList = self.services.read().unwrap().clone();
        serviceList.sort_by_key(|service| service.order());
        serviceList
    }

    /// 返回已注册的全部 Actor 消息处理器列表
    pub fn actor_handlers(&self) -> Vec<Arc<dyn ActorHandler>> {
        self.actor_handlers.read().unwrap().clone()
    }
}

impl Default for ServiceRegistry {
    fn default() -> Self {
        Self::new()
    }
}
