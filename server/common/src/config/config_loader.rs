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
    fn read_local_or_builtin(fileName: &str, builtinContent: &'static str) -> String {
        for candidatePath in [
            format!("../conf/{fileName}"),
            format!("conf/{fileName}"),
        ] {
            if Path::new(&candidatePath).exists() {
                if let Ok(fileContent) = std::fs::read_to_string(&candidatePath) {
                    info!("从本地配置文件加载 {}", candidatePath);
                    return fileContent;
                }
            }
        }
        builtinContent.to_string()
    }

    pub fn load_nacos_config() -> Result<NacosConfig> {
        let rawYaml = Self::read_local_or_builtin("nacos.yml", BUILTIN_NACOS_YML);
        let mut nacosConfig: NacosConfig =
            serde_yaml::from_str(&rawYaml).context("解析 nacos.yml 失败")?;
        if let Ok(hostValue) = std::env::var("NACOS_HOST") {
            if !hostValue.trim().is_empty() {
                nacosConfig.host = hostValue;
            }
        }
        if let Ok(portValue) = std::env::var("NACOS_PORT") {
            if let Ok(parsedPort) = portValue.trim().parse::<u16>() {
                nacosConfig.port = parsedPort;
            }
        }
        Ok(nacosConfig)
    }

    async fn load_yaml_with_nacos<T: DeserializeOwned>(
        dataId: &str,
        builtinContent: &'static str,
    ) -> Result<T> {
        if let Some(remoteContent) = NacosClient::global().get_config(dataId).await {
            if !remoteContent.trim().is_empty() {
                match serde_yaml::from_str::<T>(&remoteContent) {
                    Ok(parsedConfig) => {
                        info!("从 Nacos 配置中心加载 {}", dataId);
                        return Ok(parsedConfig);
                    }
                    Err(parseError) => {
                        warn!(
                            "解析 Nacos 配置 {} 失败，回退本地兜底: {:?}",
                            dataId, parseError
                        );
                    }
                }
            }
        }

        let localYaml = Self::read_local_or_builtin(dataId, builtinContent);
        let parsedConfig: T =
            serde_yaml::from_str(&localYaml).with_context(|| format!("解析 {dataId} 失败"))?;
        // 首次启动时自动发布默认配置模板到 Nacos
        NacosClient::global()
            .publish_config(dataId, &localYaml)
            .await;
        Ok(parsedConfig)
    }

    pub async fn load_net_config() -> Result<NetConfig> {
        Self::load_yaml_with_nacos("net.yml", BUILTIN_NET_YML).await
    }

    pub async fn load_mongo_config() -> Result<MongoConfig> {
        let mut mongoConfig: MongoConfig =
            Self::load_yaml_with_nacos("mongo.yml", BUILTIN_MONGO_YML).await?;
        if let Ok(uriValue) = std::env::var("MONGO_URI") {
            if !uriValue.trim().is_empty() {
                mongoConfig.uri = uriValue;
            }
        }
        Ok(mongoConfig)
    }

    pub async fn load_redis_config() -> Result<RedisConfig> {
        let mut redisConfig: RedisConfig =
            Self::load_yaml_with_nacos("redis.yml", BUILTIN_REDIS_YML).await?;
        if let Ok(hostValue) = std::env::var("REDIS_HOST") {
            if !hostValue.trim().is_empty() {
                redisConfig.host = hostValue;
            }
        }
        if let Ok(portValue) = std::env::var("REDIS_PORT") {
            if let Ok(parsedPort) = portValue.trim().parse::<u16>() {
                redisConfig.port = parsedPort;
            }
        }
        Ok(redisConfig)
    }
}
