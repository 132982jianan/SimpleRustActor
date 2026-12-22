use crate::modules::event::EventData;
use crate::service::{Service, ServiceOrder};
use async_trait::async_trait;
use dashmap::DashMap;
use std::any::{Any, TypeId};
use std::future::Future;
use std::pin::Pin;
use std::sync::Arc;
use tracing::error;

pub type EventFuture<'a> = Pin<Box<dyn Future<Output = Result<(), String>> + Send + 'a>>;
type ErasedListener =
    Arc<dyn for<'a> Fn(&'a (dyn Any + Send + Sync)) -> EventFuture<'a> + Send + Sync>;

struct ListenerEntry {
    subscriber_type_id: TypeId,
    subscriber_name: &'static str,
    handler: ErasedListener,
}

fn short_type_name<T: ?Sized>() -> &'static str {
    let fullTypeName = std::any::type_name::<T>();
    fullTypeName.rsplit("::").next().unwrap_or(fullTypeName)
}

/// 进程内强类型顺序异步事件总线（不跨线程，不破坏 PlayerActor 串行语义，按订阅者类型防重复订阅）
pub struct EventService {
    listeners: DashMap<TypeId, Vec<ListenerEntry>>,
}

impl EventService {
    pub fn new() -> Self {
        Self {
            listeners: DashMap::new(),
        }
    }

    /// 强类型订阅领域事件（对齐 SimpleKtActor EventService.register：以订阅者类型自动防重与定位，无需硬编码监听器名称）
    pub fn subscribe<E, S, F>(&self, _subscriber: &S, handlerFunction: F)
    where
        E: EventData,
        S: 'static,
        F: for<'a> Fn(&'a E) -> EventFuture<'a> + Send + Sync + 'static,
    {
        // 1. 校验同事件下是否已存在相同订阅者类型，防止重复订阅
        let subscriberTypeId = TypeId::of::<S>();
        let subscriberName = short_type_name::<S>();
        let eventTypeId = TypeId::of::<E>();
        let mut listenerEntries = self.listeners.entry(eventTypeId).or_default();
        if listenerEntries
            .iter()
            .any(|existingEntry| existingEntry.subscriber_type_id == subscriberTypeId)
        {
            panic!(
                "事件 {} 重复订阅监听器: {}",
                short_type_name::<E>(),
                subscriberName
            );
        }
        // 2. 将强类型处理函数擦除为统一闭包并登记到监听器列表
        let sharedHandler = Arc::new(handlerFunction);
        let erasedListener: ErasedListener = Arc::new(move |anyEvent| {
            let typedEvent = anyEvent
                .downcast_ref::<E>()
                .expect("EventService 事件类型转换失败");
            let handlerClone = sharedHandler.clone();
            Box::pin(async move { handlerClone(typedEvent).await })
        });
        listenerEntries.push(ListenerEntry {
            subscriber_type_id: subscriberTypeId,
            subscriber_name: subscriberName,
            handler: erasedListener,
        });
    }

    /// 在调用方当前任务内按注册顺序依次 .await 执行全部监听器；支持可选故障隔离
    pub async fn publish<E: EventData>(
        &self,
        eventData: &E,
        isolateFailures: bool,
    ) -> Result<(), String> {
        // 1. 读取并拷贝当前事件的监听器快照，随后立即释放 DashMap 读锁
        let Some(listenerEntries) = self.listeners.get(&TypeId::of::<E>()) else {
            return Ok(());
        };
        let listenerSnapshot: Vec<(&'static str, ErasedListener)> = listenerEntries
            .iter()
            .map(|listenerEntry| (listenerEntry.subscriber_name, listenerEntry.handler.clone()))
            .collect();
        drop(listenerEntries);

        // 2. 按注册顺序依次异步执行全部监听器，并按配置决定是否隔离异常
        for (subscriberName, listenerHandler) in listenerSnapshot {
            if let Err(listenerError) = listenerHandler(eventData as &(dyn Any + Send + Sync)).await
            {
                if isolateFailures {
                    error!("事件监听器 {} 执行失败（已隔离）: {}", subscriberName, listenerError);
                } else {
                    return Err(format!(
                        "事件监听器 {subscriberName} 执行失败: {listenerError}"
                    ));
                }
            }
        }
        Ok(())
    }
}

impl Default for EventService {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for EventService {
    fn order(&self) -> ServiceOrder {
        ServiceOrder::Event
    }

    async fn on_shutdown(&self) -> anyhow::Result<()> {
        self.listeners.clear();
        Ok(())
    }
}
