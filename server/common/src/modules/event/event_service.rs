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
    listener_id: String,
    handler: ErasedListener,
}

/// 进程内强类型顺序异步事件总线（不跨线程，不破坏 PlayerActor 串行语义，防重复订阅）
pub struct EventService {
    listeners: DashMap<TypeId, Vec<ListenerEntry>>,
}

impl EventService {
    pub fn new() -> Self {
        Self {
            listeners: DashMap::new(),
        }
    }

    pub fn subscribe<E, F>(&self, listenerId: impl Into<String>, handlerFunction: F)
    where
        E: EventData,
        F: for<'a> Fn(&'a E) -> EventFuture<'a> + Send + Sync + 'static,
    {
        let listenerId = listenerId.into();
        let eventTypeId = TypeId::of::<E>();
        let mut listenerEntries = self.listeners.entry(eventTypeId).or_default();
        if listenerEntries
            .iter()
            .any(|existingEntry| existingEntry.listener_id == listenerId)
        {
            panic!(
                "事件 {} 重复订阅监听器: {}",
                std::any::type_name::<E>(),
                listenerId
            );
        }
        let sharedHandler = Arc::new(handlerFunction);
        let erasedListener: ErasedListener = Arc::new(move |anyEvent| {
            let typedEvent = anyEvent
                .downcast_ref::<E>()
                .expect("EventService 事件类型转换失败");
            let handlerClone = sharedHandler.clone();
            Box::pin(async move { handlerClone(typedEvent).await })
        });
        listenerEntries.push(ListenerEntry {
            listener_id: listenerId,
            handler: erasedListener,
        });
    }

    /// 在调用方当前任务内按注册顺序依次 .await 执行全部监听器；支持可选故障隔离
    pub async fn publish<E: EventData>(
        &self,
        eventData: &E,
        isolateFailures: bool,
    ) -> Result<(), String> {
        let Some(listenerEntries) = self.listeners.get(&TypeId::of::<E>()) else {
            return Ok(());
        };
        let listenerSnapshot: Vec<(String, ErasedListener)> = listenerEntries
            .iter()
            .map(|listenerEntry| (listenerEntry.listener_id.clone(), listenerEntry.handler.clone()))
            .collect();
        drop(listenerEntries);

        for (listenerId, listenerHandler) in listenerSnapshot {
            if let Err(listenerError) = listenerHandler(eventData as &(dyn Any + Send + Sync)).await
            {
                if isolateFailures {
                    error!("事件监听器 {} 执行失败（已隔离）: {}", listenerId, listenerError);
                } else {
                    return Err(format!("事件监听器 {listenerId} 执行失败: {listenerError}"));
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
    fn name(&self) -> &'static str {
        "EventService"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Event
    }
}
