use crate::actor::actor_group::ActorFuture;
use crate::actor::{ActorContext, ActorGroup, ActorId, ActorState};
use dashmap::DashMap;
use prost::Message;
use std::any::{Any, TypeId};
use std::sync::Arc;

/// 绑定 DI 单例与两参 Actor 异步处理方法（自动克隆 `Inject<T>` 并装箱 Future，消除样板代码）
#[macro_export]
macro_rules! actor_fn {
    ($dependency:expr, $method:ident) => {{
        let sharedDependency = ($dependency).arc();
        move |actorContext, askMessage| {
            let dependencyClone = sharedDependency.clone();
            Box::pin(async move { dependencyClone.$method(actorContext, askMessage).await })
        }
    }};
}

/// 绑定 DI 单例与三参 `proto_request_spawn` 异步处理方法（携带 `spawning: bool`）
#[macro_export]
macro_rules! actor_spawn_fn {
    ($dependency:expr, $method:ident) => {{
        let sharedDependency = ($dependency).arc();
        move |actorContext, askMessage, spawning| {
            let dependencyClone = sharedDependency.clone();
            Box::pin(async move {
                dependencyClone
                    .$method(actorContext, askMessage, spawning)
                    .await
            })
        }
    }};
}

/// 绑定无状态异步函数到 Actor 消息处理器（自动装箱 Future）
#[macro_export]
macro_rules! actor_static_fn {
    ($handlerFunction:path) => {
        move |actorContext, askMessage| Box::pin($handlerFunction(actorContext, askMessage))
    };
}

/// 绑定无状态三参异步函数到 `proto_request_spawn`
#[macro_export]
macro_rules! actor_static_spawn_fn {
    ($handlerFunction:path) => {
        move |actorContext, askMessage, _spawning| {
            Box::pin($handlerFunction(actorContext, askMessage))
        }
    };
}

/// 针对单个 `ActorGroup<Id, S>` 的链式消息注册构建器（对标 Kotlin `actorManagerService.serve<Id, S> { ... }`）
pub struct ActorBinder<Id: ActorId, S: ActorState> {
    group: Arc<ActorGroup<Id, S>>,
}

impl<Id: ActorId, S: ActorState> ActorBinder<Id, S> {
    /// 注册仅创建新 Actor 的消息处理器
    pub fn proto_spawn<Ask, Answer, F>(&self, handlerFunction: F) -> &Self
    where
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
        F: for<'a> Fn(&'a mut ActorContext<Id, S>, Ask) -> ActorFuture<'a, Answer>
            + Send
            + Sync
            + 'static,
    {
        // 1. 向 ActorGroup 注册仅允许创建新实例的消息处理器
        self.group
            .register_handler::<Ask, Answer, _>(true, false, move |actorContext, askMessage, _| {
                handlerFunction(actorContext, askMessage)
            });
        self
    }

    /// 注册仅发往已存在 Actor 的消息处理器
    pub fn proto_request<Ask, Answer, F>(&self, handlerFunction: F) -> &Self
    where
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
        F: for<'a> Fn(&'a mut ActorContext<Id, S>, Ask) -> ActorFuture<'a, Answer>
            + Send
            + Sync
            + 'static,
    {
        // 1. 向 ActorGroup 注册仅发往已存在实例的消息处理器
        self.group
            .register_handler::<Ask, Answer, _>(false, true, move |actorContext, askMessage, _| {
                handlerFunction(actorContext, askMessage)
            });
        self
    }

    /// 注册不存在则创建、已存在则复用的消息处理器
    pub fn proto_request_spawn<Ask, Answer, F>(&self, handlerFunction: F) -> &Self
    where
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
        F: for<'a> Fn(&'a mut ActorContext<Id, S>, Ask, bool) -> ActorFuture<'a, Answer>
            + Send
            + Sync
            + 'static,
    {
        self.group
            .register_handler::<Ask, Answer, _>(true, true, handlerFunction);
        self
    }
}

/// 全局组合式 Protobuf Actor 管理器（管理全进程所有 ActorGroup 与消息原语，由 DI 容器统一托管注入）
pub struct ActorManager {
    groups: DashMap<TypeId, Arc<dyn Any + Send + Sync>>,
}

impl ActorManager {
    pub fn new() -> Self {
        Self {
            groups: DashMap::new(),
        }
    }

    fn group<Id: ActorId, S: ActorState>(&self) -> Arc<ActorGroup<Id, S>> {
        let groupEntry = self
            .groups
            .entry(TypeId::of::<Id>())
            .or_insert_with(|| ActorGroup::<Id, S>::new() as Arc<dyn Any + Send + Sync>);
        groupEntry
            .value()
            .clone()
            .downcast::<ActorGroup<Id, S>>()
            .expect("ActorGroup State 类型不匹配")
    }

    /// 返回指定 Actor 组的链式消息注册器（自动推断 Ask/Answer 类型，零冗余泛型与闭包样板）
    pub fn serve<Id: ActorId, S: ActorState>(&self) -> ActorBinder<Id, S> {
        ActorBinder {
            group: self.group::<Id, S>(),
        }
    }

    /// 注册仅创建新 Actor 的消息处理器（已存在返回 None；允许携带 initialState）
    pub fn proto_spawn<Id, S, Ask, Answer, F>(&self, handlerFunction: F)
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
        F: for<'a> Fn(&'a mut ActorContext<Id, S>, Ask) -> ActorFuture<'a, Answer>
            + Send
            + Sync
            + 'static,
    {
        self.serve::<Id, S>().proto_spawn(handlerFunction);
    }

    /// 注册仅发送给已存在 Actor 的消息处理器（不存在返回 None）
    pub fn proto_request<Id, S, Ask, Answer, F>(&self, handlerFunction: F)
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
        F: for<'a> Fn(&'a mut ActorContext<Id, S>, Ask) -> ActorFuture<'a, Answer>
            + Send
            + Sync
            + 'static,
    {
        self.serve::<Id, S>().proto_request(handlerFunction);
    }

    /// 注册不存在自动拉起、已存在直接复用的消息处理器（第三个参数 `spawning: bool` 表示本次是否新拉起）
    pub fn proto_request_spawn<Id, S, Ask, Answer, F>(&self, handlerFunction: F)
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
        F: for<'a> Fn(&'a mut ActorContext<Id, S>, Ask, bool) -> ActorFuture<'a, Answer>
            + Send
            + Sync
            + 'static,
    {
        self.serve::<Id, S>().proto_request_spawn(handlerFunction);
    }

    /// 同步等待式调用（内部通过 oneshot 回传结果；不存在或已关闭统一收敛为 None）
    pub async fn call_proto<Id, S, Ask, Answer>(
        &self,
        actorId: Id,
        askMessage: Ask,
    ) -> Option<Answer>
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
    {
        // 1. 定位目标 ActorGroup 并执行无初始状态的同步等待式调用
        self.group::<Id, S>()
            .call_proto(actorId, askMessage, None)
            .await
    }

    /// 携带初始状态创建并等待应答（仅限 proto_spawn）
    pub async fn call_proto_with_initial_state<Id, S, Ask, Answer>(
        &self,
        actorId: Id,
        askMessage: Ask,
        initialState: S,
    ) -> Option<Answer>
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
    {
        // 1. 定位目标 ActorGroup 并携带初始状态执行同步等待式创建调用
        self.group::<Id, S>()
            .call_proto(actorId, askMessage, Some(initialState))
            .await
    }

    /// 单向异步投递（不等待回包）
    pub fn post_proto<Id, S, Ask>(&self, actorId: Id, askMessage: Ask)
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Default + 'static,
    {
        self.group::<Id, S>().post_proto(actorId, askMessage, None);
    }

    /// 携带初始状态单向异步创建（仅限 proto_spawn，如 SessionConnectedAsk 绑定 WS 发送句柄）
    pub fn post_proto_with_initial_state<Id, S, Ask>(
        &self,
        actorId: Id,
        askMessage: Ask,
        initialState: S,
    ) where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Default + 'static,
    {
        self.group::<Id, S>()
            .post_proto(actorId, askMessage, Some(initialState));
    }

    /// 向同组全部活跃 Actor 广播消息
    pub fn broadcast_proto<Id, S, Ask>(&self, askMessage: Ask)
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Clone + Default + 'static,
    {
        self.group::<Id, S>().broadcast_proto(askMessage);
    }

    /// 优雅关闭整个 Actor 组：置拒建标志 -> 广播停服消息 -> 等待全部 Actor 任务排空退出
    pub async fn finalize_proto<Id, S, Ask>(&self, askMessage: Ask)
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Clone + Default + 'static,
    {
        self.group::<Id, S>().finalize_proto(askMessage).await;
    }

    /// 返回指定 Actor 组当前活跃的 Actor 数量
    pub fn active_count<Id: ActorId, S: ActorState>(&self) -> usize {
        self.group::<Id, S>().active_count()
    }
}

impl Default for ActorManager {
    fn default() -> Self {
        Self::new()
    }
}
