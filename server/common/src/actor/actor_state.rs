/// Actor 独占内存状态标记 Trait（由单个 Tokio 任务串行独占 `&mut S`）
pub trait ActorState: Send + 'static {}

impl<T: Send + 'static> ActorState for T {}
