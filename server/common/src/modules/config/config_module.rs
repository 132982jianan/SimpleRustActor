use crate::cfg;
use anyhow::Result;
use std::sync::Arc;

/// Luban 策划配置模块热更新接收接口（各模块内部用 ArcSwap 维护无锁快照）
pub trait ConfigModule: Send + Sync + 'static {
    fn name(&self) -> &'static str {
        let fullTypeName = std::any::type_name_of_val(self);
        fullTypeName.rsplit("::").next().unwrap_or(fullTypeName)
    }

    fn validate(&self, tables: &cfg::Tables) -> Result<()>;
    fn apply(&self, tables: &Arc<cfg::Tables>);
}
