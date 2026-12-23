use crate::cfg;
use crate::modules::config::ConfigModule;
use anyhow::{anyhow, Result};
use arc_swap::ArcSwap;
use std::path::PathBuf;
use std::sync::{Arc, RwLock};
use tokio::sync::Mutex;
use tracing::info;

const BUILTIN_GLOBAL_JSON: &str =
    include_str!("../../../resources/config/json/tbglobalconfig.json");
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

    /// 注册参与 Luban 配置校验与热切换的配置模块
    pub fn register_module(&self, configModule: Arc<dyn ConfigModule>) {
        self.modules.write().unwrap().push(configModule);
    }

    /// 获取当前已生效的 Luban 全量配置表只读快照
    pub fn current_tables(&self) -> Option<Arc<cfg::Tables>> {
        self.current.load().as_ref().clone()
    }

    fn resolve_json_str(fileStem: &str) -> Result<String> {
        // 1. 依次尝试从外部部署目录读取 Luban JSON 配置表文件
        let fileName = format!("{fileStem}.json");
        let candidatePaths = [
            PathBuf::from(format!("../config/json/{fileName}")),
            PathBuf::from(format!("config/json/{fileName}")),
            PathBuf::from(format!("common/resources/config/json/{fileName}")),
        ];
        for candidatePath in &candidatePaths {
            if candidatePath.exists() {
                if let Ok(jsonContent) = std::fs::read_to_string(candidatePath) {
                    return Ok(jsonContent);
                }
            }
        }
        // 2. 外部文件不存在时回退至编译期内置的默认 JSON 文本
        match fileStem {
            "tbglobalconfig" => Ok(BUILTIN_GLOBAL_JSON.to_string()),
            "tbshopconfig" => Ok(BUILTIN_SHOP_JSON.to_string()),
            "tbrankconfig" => Ok(BUILTIN_RANK_JSON.to_string()),
            unknownTable => Err(anyhow!("未找到 Luban JSON 配置表: {unknownTable}")),
        }
    }

    /// 原子加载并热更新全部策划配置（任何表解析或模块校验失败均保留旧快照不变）
    pub async fn reload_all(&self) -> Result<()> {
        // 1. 加重载互斥锁并读取解析全部 Luban JSON 构建新 Tables
        let _reloadGuard = self.reload_lock.lock().await;
        let loadedTables = cfg::Tables::new(|tableName| {
            let jsonText = Self::resolve_json_str(tableName)
                .map_err(|loadError| cfg::LubanError::Loader(loadError.to_string()))?;
            serde_json::from_str::<serde_json::Value>(&jsonText).map_err(|parseError| {
                cfg::LubanError::Loader(format!("解析 {tableName}.json 失败: {parseError}"))
            })
        })
        .map_err(|buildError| anyhow!("构建 Luban Tables 失败: {buildError}"))?;

        let registeredModules = self.modules.read().unwrap().clone();
        // 2. 第一阶段全量校验各注册配置模块，任一失败即中止回滚
        for configModule in &registeredModules {
            configModule.validate(&loadedTables).map_err(|validateError| {
                anyhow!("配置模块 {} 校验失败: {validateError}", configModule.name())
            })?;
        }

        // 3. 第二阶段原子切换各模块快照并更新全局当前 Tables 引用
        let sharedTables = Arc::new(loadedTables);
        for configModule in &registeredModules {
            configModule.apply(&sharedTables);
        }
        self.current.store(Arc::new(Some(sharedTables)));
        info!(
            "Luban 配置加载/热重载完成，生效模块数={}",
            registeredModules.len()
        );
        Ok(())
    }
}

impl Default for ConfigManager {
    fn default() -> Self {
        Self::new()
    }
}
