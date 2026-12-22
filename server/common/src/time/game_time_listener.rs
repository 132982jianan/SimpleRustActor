use async_trait::async_trait;

/// 分布式逻辑时间偏移变更监听器（在 watch 合并唤醒任务中按序执行）
#[async_trait]
pub trait GameTimeListener: Send + Sync + 'static {
    fn name(&self) -> &'static str {
        let fullTypeName = std::any::type_name_of_val(self);
        fullTypeName.rsplit("::").next().unwrap_or(fullTypeName)
    }

    async fn on_game_time_changed(&self, newOffsetMillis: i64, newGameTimeMillis: i64);
}
