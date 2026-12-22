use crate::actor::{ActorId, ActorState};
use std::future::Future;
use std::pin::Pin;

pub type BoxCloseHook = Box<dyn FnOnce() -> Pin<Box<dyn Future<Output = ()> + Send>> + Send>;

/// 单个 Actor 运行上下文（在独立 Tokio 任务内独占 `Option<S>`，实现零锁串行隔离）
pub struct ActorContext<Id: ActorId, S: ActorState> {
    id: Id,
    state: Option<S>,
    closing: bool,
    on_close_hooks: Vec<BoxCloseHook>,
}

impl<Id: ActorId, S: ActorState> ActorContext<Id, S> {
    pub(crate) fn new(actorId: Id, initialState: Option<S>) -> Self {
        Self {
            id: actorId,
            state: initialState,
            closing: false,
            on_close_hooks: Vec::new(),
        }
    }

    pub fn id(&self) -> &Id {
        &self.id
    }

    pub fn state(&self) -> Option<&S> {
        self.state.as_ref()
    }

    pub fn state_mut(&mut self) -> Option<&mut S> {
        self.state.as_mut()
    }

    pub fn set_state(&mut self, actorState: S) {
        self.state = Some(actorState);
    }

    pub fn take_state(&mut self) -> Option<S> {
        self.state.take()
    }

    pub fn state_or_insert_with<F: FnOnce() -> S>(&mut self, stateFactory: F) -> &mut S {
        self.state.get_or_insert_with(stateFactory)
    }

    pub fn is_closing(&self) -> bool {
        self.closing
    }

    /// 标记当前 Actor 在本条消息处理完毕后关闭，退出循环并排空残留邮箱
    pub fn close(&mut self) {
        self.closing = true;
    }

    /// 注册 Actor 关闭后执行的异步清理钩子
    pub fn on_close<F, Fut>(&mut self, closeHook: F)
    where
        F: FnOnce() -> Fut + Send + 'static,
        Fut: Future<Output = ()> + Send + 'static,
    {
        self.on_close_hooks
            .push(Box::new(move || Box::pin(closeHook())));
    }

    pub(crate) fn drain_close_hooks(&mut self) -> Vec<BoxCloseHook> {
        std::mem::take(&mut self.on_close_hooks)
    }
}
