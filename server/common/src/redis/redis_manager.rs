use crate::config::ConfigLoader;
use crate::redis::RedisKey;
use anyhow::{Context, Result};
use once_cell::sync::OnceCell;
use redis::aio::ConnectionManager;
use redis::AsyncCommands;
use std::sync::Arc;
use tracing::info;

/// Redis 异步连接管理器（严禁在业务中使用分布式锁与 Lua 脚本；SET NX EX 仅限运维调时使用）
pub struct RedisManager {
    connection: ConnectionManager,
}

static GLOBAL_REDIS: OnceCell<Arc<RedisManager>> = OnceCell::new();

impl RedisManager {
    /// 获取全局单例 Redis 管理器实例
    pub fn global() -> &'static Arc<Self> {
        GLOBAL_REDIS.get().expect("RedisManager 尚未初始化")
    }

    /// 校验键名唯一性并初始化全局 Redis 异步连接管理器
    pub async fn init() -> Result<Arc<Self>> {
        // 1. 校验 Redis 键名唯一性并加载连接配置
        RedisKey::validate_unique();
        let redisConfig = ConfigLoader::load_redis_config().await?;
        // 2. 创建异步 ConnectionManager 并注册为全局单例
        let redisClient =
            redis::Client::open(redisConfig.connection_url()).context("构建 Redis Client 失败")?;
        let connectionManager = ConnectionManager::new(redisClient)
            .await
            .context("连接 Redis 失败")?;
        let redisManager = Arc::new(Self {
            connection: connectionManager,
        });
        let _ = GLOBAL_REDIS.set(redisManager.clone());
        info!(
            "RedisManager 初始化完成: {}:{}",
            redisConfig.host, redisConfig.port
        );
        Ok(redisManager)
    }

    /// 克隆并返回一个可复用的 Redis 异步连接句柄
    pub fn conn(&self) -> ConnectionManager {
        self.connection.clone()
    }

    /// 读取指定键的字符串值
    pub async fn get_string(&self, redisKey: &str) -> Result<Option<String>> {
        let mut connection = self.conn();
        Ok(connection.get(redisKey).await?)
    }

    /// 写入指定键的字符串值
    pub async fn set_string(&self, redisKey: &str, value: &str) -> Result<()> {
        let mut connection = self.conn();
        let _: () = connection.set(redisKey, value).await?;
        Ok(())
    }

    /// 仅限运维调时 GameTimeOffsetManager 使用的简单防并发占位锁
    pub async fn set_nx_ex(
        &self,
        redisKey: &str,
        value: &str,
        ttlSeconds: u64,
    ) -> Result<bool> {
        // 1. 构造 SET NX EX 命令并异步提交至 Redis
        let mut connection = self.conn();
        let commandResult: Option<String> = redis::cmd("SET")
            .arg(redisKey)
            .arg(value)
            .arg("NX")
            .arg("EX")
            .arg(ttlSeconds)
            .query_async(&mut connection)
            .await?;
        // 2. 根据返回值判断占位锁是否获取成功
        Ok(commandResult.is_some())
    }

    /// 删除指定键
    pub async fn del(&self, redisKey: &str) -> Result<()> {
        let mut connection = self.conn();
        let _: () = connection.del(redisKey).await?;
        Ok(())
    }

    /// 设置 Hash 指定字段的值
    pub async fn hset(&self, redisKey: &str, fieldName: &str, value: &str) -> Result<()> {
        let mut connection = self.conn();
        let _: () = connection.hset(redisKey, fieldName, value).await?;
        Ok(())
    }

    /// 读取 Hash 指定字段的值
    pub async fn hget(&self, redisKey: &str, fieldName: &str) -> Result<Option<String>> {
        let mut connection = self.conn();
        Ok(connection.hget(redisKey, fieldName).await?)
    }

    /// 批量读取 Hash 多个字段的值
    pub async fn hmget(&self, redisKey: &str, fieldNames: &[String]) -> Result<Vec<Option<String>>> {
        if fieldNames.is_empty() {
            return Ok(Vec::new());
        }
        let mut connection = self.conn();
        let fieldValues: Vec<Option<String>> = redis::cmd("HMGET")
            .arg(redisKey)
            .arg(fieldNames)
            .query_async(&mut connection)
            .await?;
        Ok(fieldValues)
    }

    /// 删除 Hash 指定字段
    pub async fn hdel(&self, redisKey: &str, fieldName: &str) -> Result<()> {
        let mut connection = self.conn();
        let _: () = connection.hdel(redisKey, fieldName).await?;
        Ok(())
    }

    /// 查询有序集合中指定成员的分值
    pub async fn zscore(&self, redisKey: &str, memberKey: &str) -> Result<Option<f64>> {
        let mut connection = self.conn();
        Ok(connection.zscore(redisKey, memberKey).await?)
    }

    /// 向有序集合写入或更新指定成员的分值
    pub async fn zadd(&self, redisKey: &str, memberKey: &str, score: f64) -> Result<()> {
        let mut connection = self.conn();
        let _: () = connection.zadd(redisKey, memberKey, score).await?;
        Ok(())
    }

    /// 按分值降序读取有序集合指定区间内的成员及分值
    pub async fn zrevrange_withscores(
        &self,
        redisKey: &str,
        startIndex: isize,
        stopIndex: isize,
    ) -> Result<Vec<(String, f64)>> {
        let mut connection = self.conn();
        Ok(connection
            .zrevrange_withscores(redisKey, startIndex, stopIndex)
            .await?)
    }

    /// 查询指定成员在有序集合降序排列中的 0 起始索引
    pub async fn zrevrank(&self, redisKey: &str, memberKey: &str) -> Result<Option<usize>> {
        let mut connection = self.conn();
        Ok(connection.zrevrank(redisKey, memberKey).await?)
    }

    /// 从有序集合中移除指定成员
    pub async fn zrem(&self, redisKey: &str, memberKey: &str) -> Result<()> {
        let mut connection = self.conn();
        let _: () = connection.zrem(redisKey, memberKey).await?;
        Ok(())
    }

    /// 读取 Redis 服务端当前毫秒时间戳（用于排行榜同分先达排序）
    pub async fn current_redis_time_millis(&self) -> Result<i64> {
        let mut connection = self.conn();
        let (seconds, microseconds): (i64, i64) =
            redis::cmd("TIME").query_async(&mut connection).await?;
        Ok(seconds * 1000 + microseconds / 1000)
    }
}
