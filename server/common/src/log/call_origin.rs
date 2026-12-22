use crate::context::NodeContext;
use std::future::Future;

tokio::task_local! {
    /// 当前异步任务链路调用源标识（格式：`<processName>.<Actor>(<id>)` 或 `http:<path>`）
    pub static CALL_ORIGIN: String;
}

/// 获取当前任务的调用源标识，未设置时返回当前节点进程名
pub fn current_origin() -> String {
    CALL_ORIGIN
        .try_with(|origin| origin.clone())
        .unwrap_or_else(|_| NodeContext::process_name().to_string())
}

/// 在指定调用源作用域内执行异步任务
pub async fn scope_origin<F, T>(origin: String, future: F) -> T
where
    F: Future<Output = T>,
{
    CALL_ORIGIN.scope(origin, future).await
}
