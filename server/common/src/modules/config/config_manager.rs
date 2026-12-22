use crate::modules::config::ConfigModule;
use anyhow::{anyhow, Result};
use arc_swap::ArcSwap;
use std::path::PathBuf;
use std::sync::{Arc, RwLock};
use tokio::sync::Mutex;
use tracing::info;

const BUILTIN_GLOBAL_JSON: &str = include_str!("../../../resources/config/json/tbglobalconfig.json");
const BUILTIN_SHOP_JSON: &str = include_str!("../../../resources/config/json/tbshopconfig.json");
const BUILTIN_RANK_JSON: &str = include_str!("../../../resources/config/json/tbrankconfig.json");

/// Luban 配置表原子加载与热重载管理器（Mutex 串行 + 解析校验失败自动回滚）
pub struct ConfigManager {
    reload_lock: Mutex<()>,
    current: ArcSwap<Option<Arc<cfg::Tables>>>,
    modules: RwLock<Vec<Arc<dyn ConfigModule>>>,
}

impl ConfigManager {
    pub fn new() -> Self {
        Self {
            reload_lock: Mutex::new(()),
            current: ArcSwap::from_pointee(None),
            modules: RwLock::new(Vec::new()),
        }
    }

    pub fn register_module(&self, module: Arc<dyn ConfigModule>) {
        self.modules.write().unwrap().push(module);
    }

    pub fn current_tables(&self) -> Option<Arc<cfg::Tables>> {
        self.current.load().as_ref().clone()
    }

    fn resolve_json_str(file_stem: &str) -> Result<String> {
        let filename = format!("{file_stem}.json");
        let candidates = [
            PathBuf::from(format!("../config/json/{filename}")),
            PathBuf::from(format!("config/json/{filename}")),
            PathBuf::from(format!("common/resources/config/json/{filename}")),
        ];
        for path in &candidates {
            if path.exists() {
                if let Ok(content) = std::fs::read_to_string(path) {
                    return Ok(content);
                }
            }
        }
        match file_stem {
            "tbglobalconfig" => Ok(BUILTIN_GLOBAL_JSON.to_string()),
            "tbshopconfig" => Ok(BUILTIN_SHOP_JSON.to_string()),
            "tbrankconfig" => Ok(BUILTIN_RANK_JSON.to_string()),
            other => Err(anyhow!("未找到 Luban JSON 配置表: {other}")),
        }
    }

    /// 原子加载并热更新全部策划配置（任何表解析或模块校验失败均保留旧快照不变）
    pub async fn reload_all(&self) -> Result<()> {
        let _guard = self.reload_lock.lock().await;
        let tables = cfg::Tables::new(|name| {
            let text = Self::resolve_json_str(name)
                .map_err(|e| cfg::LubanError::Loader(e.to_string()))?;
            serde_json::from_str::<serde_json::Value>(&text)
                .map_err(|e| cfg::LubanError::Loader(format!("解析 {name}.json 失败: {e}")))
        })
        .map_err(|e| anyhow!("构建 Luban Tables 失败: {e}"))?;

        let modules = self.modules.read().unwrap().clone();
        // 第一阶段：全部校验，任一失败即中止回滚
        for module in &modules {
            module
                .validate(&tables)
                .map_err(|e| anyhow!("配置模块 {} 校验失败: {e}", module.name()))?;
        }

        // 第二阶段：原子切换各模块无锁快照
        let tables = Arc::new(tables);
        for module in &modules {
            module.apply(&tables);
        }
        self.current.store(Arc::new(Some(tables)));
        info!("Luban 配置加载/热重载完成，生效模块数={}", modules.len());
        Ok(())
    }
}

impl Default for ConfigManager {
    fn default() -> Self {
        Self::new()
    }
}
