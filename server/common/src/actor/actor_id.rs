use std::fmt::{Debug, Display};
use std::hash::Hash;

/// Actor 唯一标识 Trait（所有业务 ActorId 必须实现此 Trait）
pub trait ActorId: Clone + Debug + Display + Eq + PartialEq + Hash + Send + Sync + 'static {
    /// 返回简短可读的 Actor 类型名称（用于日志与重复注册校验）
    fn actor_type_name() -> &'static str {
        let fullTypeName = std::any::type_name::<Self>();
        let shortTypeName = fullTypeName.rsplit("::").next().unwrap_or(fullTypeName);
        shortTypeName.strip_suffix("Id").unwrap_or(shortTypeName)
    }
}
