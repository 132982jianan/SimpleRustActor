use crate::di::{Inject, Injectable};
use crate::modules::config::{ConfigManager, ConfigModule};
use crate::service::{Service, ServiceOrder};
use anyhow::Result;
use async_trait::async_trait;
use std::sync::Arc;

/// Luban 策划配置核心服务（ServiceOrder::Config，最早初始化）
#[derive(Default, Injectable)]
pub struct ConfigService {
    // 策划配置管理器：负责原子加载、校验、热重载全部 Luban 配置表并原子切换快照
    #[inject]
    config_manager: Inject<ConfigManager>,
}

impl ConfigService {
    pub fn register_module(&self, module: Arc<dyn ConfigModule>) {
        self.config_manager.register_module(module);
    }

    pub async fn load(&self) -> Result<()> {
        self.config_manager.reload_all().await
    }

    pub async fn reload(&self) -> Result<()> {
        self.config_manager.reload_all().await
    }

    pub fn tables(&self) -> Option<Arc<cfg::Tables>> {
        self.config_manager.current_tables()
    }
}

#[async_trait]
impl Service for ConfigService {
    fn order(&self) -> ServiceOrder {
        ServiceOrder::Config
    }
}
