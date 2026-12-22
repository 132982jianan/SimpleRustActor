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
type ErasedListener = Arc<dyn for<'a> Fn(&'a (dyn Any + Send + Sync)) -> EventFuture<'a> + Send + Sync>;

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

    pub fn subscribe<E, F>(&self, listener_id: impl Into<String>, handler: F)
    where
        E: EventData,
        F: for<'a> Fn(&'a E) -> EventFuture<'a> + Send + Sync + 'static,
    {
        let listener_id = listener_id.into();
        let type_id = TypeId::of::<E>();
        let mut entry = self.listeners.entry(type_id).or_default();
        if entry.iter().any(|l| l.listener_id == listener_id) {
            panic!(
                "事件 {} 重复订阅监听器: {}",
                std::any::type_name::<E>(),
                listener_id
            );
        }
        let f = Arc::new(handler);
        let erased: ErasedListener = Arc::new(move |any_evt| {
            let evt = any_evt
                .downcast_ref::<E>()
                .expect("EventService 事件类型转换失败");
            let f = f.clone();
            Box::pin(async move { f(evt).await })
        });
        entry.push(ListenerEntry {
            listener_id,
            handler: erased,
        });
    }

    /// 在调用方当前任务内按注册顺序依次 .await 执行全部监听器；支持可选故障隔离
    pub async fn publish<E: EventData>(&self, event: &E, isolate_failures: bool) -> Result<(), String> {
        let Some(entries) = self.listeners.get(&TypeId::of::<E>()) else {
            return Ok(());
        };
        let snapshot: Vec<(String, ErasedListener)> = entries
            .iter()
            .map(|e| (e.listener_id.clone(), e.handler.clone()))
            .collect();
        drop(entries);

        for (listener_id, handler) in snapshot {
            if let Err(err) = handler(event as &(dyn Any + Send + Sync)).await {
                if isolate_failures {
                    error!("事件监听器 {} 执行失败（已隔离）: {}", listener_id, err);
                } else {
                    return Err(format!("事件监听器 {listener_id} 执行失败: {err}"));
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
