use thiserror::Error;

/// Actor 调用与调度内部错误定义
#[derive(Debug, Error)]
pub enum ActorError {
    #[error("目标 Actor 不存在或已关闭")]
    NotFound,
    #[error("目标 Actor 组正在停服，拒绝新建实例")]
    ShuttingDown,
    #[error("Actor 已存在，proto_spawn 拒绝重复创建")]
    AlreadyExists,
    #[error("未注册该消息处理器: {0}")]
    HandlerNotFound(String),
    #[error("仅 proto_spawn 允许携带 initial_state")]
    InitialStateNotAllowed,
    #[error("Actor 禁止在自身邮箱内 call_proto 自身（防止死锁）: {0}")]
    SelfCallDeadlock(String),
    #[error("Actor 消息处理异常: {0}")]
    HandlerFailed(String),
}
