use crate::actor::actor_group::ActorFuture;
use crate::actor::{ActorContext, ActorGroup, ActorId, ActorState};
use dashmap::DashMap;
use once_cell::sync::Lazy;
use prost::Message;
use std::any::{Any, TypeId};
use std::sync::Arc;

/// 绑定 DI 单例与两参 Actor 异步处理方法（自动克隆 `Inject<T>` 并装箱 Future，消除 `let m = ...` 样板）
#[macro_export]
macro_rules! actor_fn {
    ($dep:expr, $method:ident) => {{
        let __dep = ($dep).arc();
        move |ctx, ask| {
            let __d = __dep.clone();
            Box::pin(async move { __d.$method(ctx, ask).await })
        }
    }};
}

/// 绑定 DI 单例与三参 `proto_request_spawn` 异步处理方法（携带 `spawning: bool`）
#[macro_export]
macro_rules! actor_spawn_fn {
    ($dep:expr, $method:ident) => {{
        let __dep = ($dep).arc();
        move |ctx, ask, spawning| {
            let __d = __dep.clone();
            Box::pin(async move { __d.$method(ctx, ask, spawning).await })
        }
    }};
}

/// 绑定无状态异步函数到 Actor 消息处理器（自动装箱 Future）
#[macro_export]
macro_rules! actor_static_fn {
    ($func:path) => {
        move |ctx, ask| Box::pin($func(ctx, ask))
    };
}

/// 绑定无状态三参异步函数到 `proto_request_spawn`
#[macro_export]
macro_rules! actor_static_spawn_fn {
    ($func:path) => {
        move |ctx, ask, _spawning| Box::pin($func(ctx, ask))
    };
}

/// 针对单个 `ActorGroup<Id, S>` 的链式消息注册构建器（对标 Kotlin `actorManagerService.serve<Id, S> { ... }`）
pub struct ActorBinder<Id: ActorId, S: ActorState> {
    group: Arc<ActorGroup<Id, S>>,
}

impl<Id: ActorId, S: ActorState> ActorBinder<Id, S> {
    pub fn proto_spawn<Ask, Answer, F>(&self, f: F) -> &Self
    where
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
        F: for<'a> Fn(&'a mut ActorContext<Id, S>, Ask) -> ActorFuture<'a, Answer>
            + Send
            + Sync
            + 'static,
    {
        self.group
            .register_handler::<Ask, Answer, _>(true, false, move |ctx, ask, _| f(ctx, ask));
        self
    }

    pub fn proto_request<Ask, Answer, F>(&self, f: F) -> &Self
    where
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
        F: for<'a> Fn(&'a mut ActorContext<Id, S>, Ask) -> ActorFuture<'a, Answer>
            + Send
            + Sync
            + 'static,
    {
        self.group
            .register_handler::<Ask, Answer, _>(false, true, move |ctx, ask, _| f(ctx, ask));
        self
    }

    pub fn proto_request_spawn<Ask, Answer, F>(&self, f: F) -> &Self
    where
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
        F: for<'a> Fn(&'a mut ActorContext<Id, S>, Ask, bool) -> ActorFuture<'a, Answer>
            + Send
            + Sync
            + 'static,
    {
        self.group.register_handler::<Ask, Answer, _>(true, true, f);
        self
    }
}

/// 全局组合式 Protobuf Actor 管理器（管理全进程所有 ActorGroup 与消息原语）
pub struct ActorManager {
    groups: DashMap<TypeId, Arc<dyn Any + Send + Sync>>,
}

static GLOBAL_ACTOR_MANAGER: Lazy<ActorManager> = Lazy::new(ActorManager::new);

impl ActorManager {
    pub fn new() -> Self {
        Self {
            groups: DashMap::new(),
        }
    }

    pub fn global() -> &'static Self {
        &GLOBAL_ACTOR_MANAGER
    }

    fn group<Id: ActorId, S: ActorState>(&self) -> Arc<ActorGroup<Id, S>> {
        let entry = self
            .groups
            .entry(TypeId::of::<Id>())
            .or_insert_with(|| ActorGroup::<Id, S>::new() as Arc<dyn Any + Send + Sync>);
        entry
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

    /// 注册仅创建新 Actor 的消息处理器（已存在返回 None；允许携带 initial_state）
    pub fn proto_spawn<Id, S, Ask, Answer, F>(&self, f: F)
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
        self.serve::<Id, S>().proto_spawn(f);
    }

    /// 注册仅发送给已存在 Actor 的消息处理器（不存在返回 None）
    pub fn proto_request<Id, S, Ask, Answer, F>(&self, f: F)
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
        self.serve::<Id, S>().proto_request(f);
    }

    /// 注册不存在自动拉起、已存在直接复用的消息处理器（第三个参数 `spawning: bool` 表示本次是否新拉起）
    pub fn proto_request_spawn<Id, S, Ask, Answer, F>(&self, f: F)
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
        self.serve::<Id, S>().proto_request_spawn(f);
    }

    /// 同步等待式调用（内部通过 oneshot 回传结果；不存在或已关闭统一收敛为 None）
    pub async fn call_proto<Id, S, Ask, Answer>(&self, id: Id, ask: Ask) -> Option<Answer>
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
    {
        self.group::<Id, S>().call_proto(id, ask, None).await
    }

    /// 携带初始状态创建并等待应答（仅限 proto_spawn）
    pub async fn call_proto_with_initial_state<Id, S, Ask, Answer>(
        &self,
        id: Id,
        ask: Ask,
        initial_state: S,
    ) -> Option<Answer>
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
    {
        self.group::<Id, S>()
            .call_proto(id, ask, Some(initial_state))
            .await
    }

    /// 单向异步投递（不等待回包）
    pub fn post_proto<Id, S, Ask>(&self, id: Id, ask: Ask)
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Default + 'static,
    {
        self.group::<Id, S>().post_proto(id, ask, None);
    }

    /// 携带初始状态单向异步创建（仅限 proto_spawn，如 SessionConnectedAsk 绑定 WS 发送句柄）
    pub fn post_proto_with_initial_state<Id, S, Ask>(&self, id: Id, ask: Ask, initial_state: S)
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Default + 'static,
    {
        self.group::<Id, S>()
            .post_proto(id, ask, Some(initial_state));
    }

    /// 向同组全部活跃 Actor 广播消息
    pub fn broadcast_proto<Id, S, Ask>(&self, ask: Ask)
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Clone + Default + 'static,
    {
        self.group::<Id, S>().broadcast_proto(ask);
    }

    /// 优雅关闭整个 Actor 组：置拒建标志 -> 广播停服消息 -> 等待全部 Actor 任务排空退出
    pub async fn finalize_proto<Id, S, Ask>(&self, ask: Ask)
    where
        Id: ActorId,
        S: ActorState,
        Ask: Message + Clone + Default + 'static,
    {
        self.group::<Id, S>().finalize_proto(ask).await;
    }

    pub fn active_count<Id: ActorId, S: ActorState>(&self) -> usize {
        self.group::<Id, S>().active_count()
    }
}

impl Default for ActorManager {
    fn default() -> Self {
        Self::new()
    }
}
