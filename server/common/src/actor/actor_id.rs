use std::fmt::{Debug, Display};
use std::hash::Hash;

/// Actor 唯一标识 Trait（所有业务 ActorId 必须实现此 Trait）
pub trait ActorId: Clone + Debug + Display + Eq + PartialEq + Hash + Send + Sync + 'static {
    /// 返回简短可读的 Actor 类型名称（用于日志与 CALL_ORIGIN）
    fn actor_type_name() -> &'static str {
        let full = std::any::type_name::<Self>();
        let short = full.rsplit("::").next().unwrap_or(full);
        short.strip_suffix("Id").unwrap_or(short)
    }
}
