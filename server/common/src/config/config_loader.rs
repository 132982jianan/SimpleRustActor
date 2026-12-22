use crate::config::{MongoConfig, NacosConfig, NetConfig, RedisConfig};
use crate::nacos::NacosClient;
use anyhow::{Context, Result};
use serde::de::DeserializeOwned;
use std::path::Path;
use tracing::{info, warn};

const BUILTIN_NACOS_YML: &str = include_str!("../../resources/conf/nacos.yml");
const BUILTIN_NET_YML: &str = include_str!("../../resources/conf/net.yml");
const BUILTIN_MONGO_YML: &str = include_str!("../../resources/conf/mongo.yml");
const BUILTIN_REDIS_YML: &str = include_str!("../../resources/conf/redis.yml");

/// 分层 YAML 配置加载器（优先级：Env > Nacos > ../conf/ > conf/ > 二进制内置兜底）
pub struct ConfigLoader;

impl ConfigLoader {
    fn read_local_or_builtin(file_name: &str, builtin: &'static str) -> String {
        for candidate in [
            format!("../conf/{file_name}"),
            format!("conf/{file_name}"),
        ] {
            if Path::new(&candidate).exists() {
                if let Ok(content) = std::fs::read_to_string(&candidate) {
                    info!("从本地配置文件加载 {}", candidate);
                    return content;
                }
            }
        }
        builtin.to_string()
    }

    pub fn load_nacos_config() -> Result<NacosConfig> {
        let raw = Self::read_local_or_builtin("nacos.yml", BUILTIN_NACOS_YML);
        let mut cfg: NacosConfig =
            serde_yaml::from_str(&raw).context("解析 nacos.yml 失败")?;
        if let Ok(v) = std::env::var("NACOS_HOST") {
            if !v.trim().is_empty() {
                cfg.host = v;
            }
        }
        if let Ok(v) = std::env::var("NACOS_PORT") {
            if let Ok(p) = v.trim().parse::<u16>() {
                cfg.port = p;
            }
        }
        Ok(cfg)
    }

    async fn load_yaml_with_nacos<T: DeserializeOwned>(
        data_id: &str,
        builtin: &'static str,
    ) -> Result<T> {
        if let Some(content) = NacosClient::global().get_config(data_id).await {
            if !content.trim().is_empty() {
                match serde_yaml::from_str::<T>(&content) {
                    Ok(parsed) => {
                        info!("从 Nacos 配置中心加载 {}", data_id);
                        return Ok(parsed);
                    }
                    Err(err) => {
                        warn!("解析 Nacos 配置 {} 失败，回退本地兜底: {:?}", data_id, err);
                    }
                }
            }
        }

        let local_raw = Self::read_local_or_builtin(data_id, builtin);
        let parsed: T =
            serde_yaml::from_str(&local_raw).with_context(|| format!("解析 {data_id} 失败"))?;
        // 首次启动时自动发布默认配置模板到 Nacos
        NacosClient::global().publish_config(data_id, &local_raw).await;
        Ok(parsed)
    }

    pub async fn load_net_config() -> Result<NetConfig> {
        Self::load_yaml_with_nacos("net.yml", BUILTIN_NET_YML).await
    }

    pub async fn load_mongo_config() -> Result<MongoConfig> {
        let mut cfg: MongoConfig =
            Self::load_yaml_with_nacos("mongo.yml", BUILTIN_MONGO_YML).await?;
        if let Ok(v) = std::env::var("MONGO_URI") {
            if !v.trim().is_empty() {
                cfg.uri = v;
            }
        }
        Ok(cfg)
    }

    pub async fn load_redis_config() -> Result<RedisConfig> {
        let mut cfg: RedisConfig =
            Self::load_yaml_with_nacos("redis.yml", BUILTIN_REDIS_YML).await?;
        if let Ok(v) = std::env::var("REDIS_HOST") {
            if !v.trim().is_empty() {
                cfg.host = v;
            }
        }
        if let Ok(v) = std::env::var("REDIS_PORT") {
            if let Ok(p) = v.trim().parse::<u16>() {
                cfg.port = p;
            }
        }
        Ok(cfg)
    }
}
