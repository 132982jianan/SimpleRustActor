/// 进程内事件载荷标记 Trait（同一 Actor 协程内顺序分发）
pub trait EventData: Send + Sync + 'static {}

impl<T: Send + Sync + 'static> EventData for T {}
