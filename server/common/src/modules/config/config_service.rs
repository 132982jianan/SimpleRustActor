use crate::modules::config::{ConfigManager, ConfigModule};
use crate::service::{Service, ServiceOrder};
use anyhow::Result;
use async_trait::async_trait;
use std::sync::Arc;

/// Luban 策划配置核心服务（ServiceOrder::Config，最早初始化）
pub struct ConfigService {
    manager: Arc<ConfigManager>,
}

impl ConfigService {
    pub fn new() -> Self {
        Self {
            manager: Arc::new(ConfigManager::new()),
        }
    }

    pub fn register_module(&self, module: Arc<dyn ConfigModule>) {
        self.manager.register_module(module);
    }

    pub async fn load(&self) -> Result<()> {
        self.manager.reload_all().await
    }

    pub async fn reload(&self) -> Result<()> {
        self.manager.reload_all().await
    }

    pub fn tables(&self) -> Option<Arc<cfg::Tables>> {
        self.manager.current_tables()
    }
}

impl Default for ConfigService {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for ConfigService {
    fn name(&self) -> &'static str {
        "ConfigService"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Config
    }
}
