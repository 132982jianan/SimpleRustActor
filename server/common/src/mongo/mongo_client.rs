use crate::config::ConfigLoader;
use anyhow::{Context, Result};
use bson::doc;
use mongodb::{Client, Database};
use once_cell::sync::OnceCell;
use std::sync::Arc;
use tracing::info;

/// MongoDB 异步客户端单例
pub struct Mongo {
    client: Client,
    database: Database,
}

static GLOBAL_MONGO: OnceCell<Arc<Mongo>> = OnceCell::new();

impl Mongo {
    pub fn global() -> &'static Arc<Self> {
        GLOBAL_MONGO.get().expect("Mongo 尚未初始化")
    }

    pub async fn init() -> Result<Arc<Self>> {
        let cfg = ConfigLoader::load_mongo_config().await?;
        let client = Client::with_uri_str(&cfg.uri)
            .await
            .with_context(|| format!("连接 MongoDB 失败: {}", cfg.uri))?;
        let database = client.database(&cfg.database);
        database
            .run_command(doc! { "ping": 1 })
            .await
            .context("MongoDB ping 校验失败")?;

        let inst = Arc::new(Self { client, database });
        let _ = GLOBAL_MONGO.set(inst.clone());
        info!("MongoDB 初始化完成: uri={}, db={}", cfg.uri, cfg.database);
        Ok(inst)
    }

    pub fn client(&self) -> &Client {
        &self.client
    }

    pub fn database(&self) -> &Database {
        &self.database
    }
}
