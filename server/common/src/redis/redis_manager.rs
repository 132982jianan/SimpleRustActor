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
    conn: ConnectionManager,
}

static GLOBAL_REDIS: OnceCell<Arc<RedisManager>> = OnceCell::new();

impl RedisManager {
    pub fn global() -> &'static Arc<Self> {
        GLOBAL_REDIS.get().expect("RedisManager 尚未初始化")
    }

    pub async fn init() -> Result<Arc<Self>> {
        RedisKey::validate_unique();
        let cfg = ConfigLoader::load_redis_config().await?;
        let client = redis::Client::open(cfg.connection_url()).context("构建 Redis Client 失败")?;
        let conn = ConnectionManager::new(client)
            .await
            .context("连接 Redis 失败")?;
        let mgr = Arc::new(Self { conn });
        let _ = GLOBAL_REDIS.set(mgr.clone());
        info!("RedisManager 初始化完成: {}:{}", cfg.host, cfg.port);
        Ok(mgr)
    }

    pub fn conn(&self) -> ConnectionManager {
        self.conn.clone()
    }

    pub async fn get_string(&self, key: &str) -> Result<Option<String>> {
        let mut c = self.conn();
        Ok(c.get(key).await?)
    }

    pub async fn set_string(&self, key: &str, value: &str) -> Result<()> {
        let mut c = self.conn();
        let _: () = c.set(key, value).await?;
        Ok(())
    }

    /// 仅限运维调时 GameTimeOffsetManager 使用的简单防并发占位锁
    pub async fn set_nx_ex(&self, key: &str, value: &str, ttl_secs: u64) -> Result<bool> {
        let mut c = self.conn();
        let res: Option<String> = redis::cmd("SET")
            .arg(key)
            .arg(value)
            .arg("NX")
            .arg("EX")
            .arg(ttl_secs)
            .query_async(&mut c)
            .await?;
        Ok(res.is_some())
    }

    pub async fn del(&self, key: &str) -> Result<()> {
        let mut c = self.conn();
        let _: () = c.del(key).await?;
        Ok(())
    }

    pub async fn hset(&self, key: &str, field: &str, value: &str) -> Result<()> {
        let mut c = self.conn();
        let _: () = c.hset(key, field, value).await?;
        Ok(())
    }

    pub async fn hget(&self, key: &str, field: &str) -> Result<Option<String>> {
        let mut c = self.conn();
        Ok(c.hget(key, field).await?)
    }

    pub async fn hmget(&self, key: &str, fields: &[String]) -> Result<Vec<Option<String>>> {
        if fields.is_empty() {
            return Ok(Vec::new());
        }
        let mut c = self.conn();
        let res: Vec<Option<String>> = redis::cmd("HMGET")
            .arg(key)
            .arg(fields)
            .query_async(&mut c)
            .await?;
        Ok(res)
    }

    pub async fn hdel(&self, key: &str, field: &str) -> Result<()> {
        let mut c = self.conn();
        let _: () = c.hdel(key, field).await?;
        Ok(())
    }

    pub async fn zscore(&self, key: &str, member: &str) -> Result<Option<f64>> {
        let mut c = self.conn();
        Ok(c.zscore(key, member).await?)
    }

    pub async fn zadd(&self, key: &str, member: &str, score: f64) -> Result<()> {
        let mut c = self.conn();
        let _: () = c.zadd(key, member, score).await?;
        Ok(())
    }

    pub async fn zrevrange_withscores(
        &self,
        key: &str,
        start: isize,
        stop: isize,
    ) -> Result<Vec<(String, f64)>> {
        let mut c = self.conn();
        Ok(c.zrevrange_withscores(key, start, stop).await?)
    }

    pub async fn zrevrank(&self, key: &str, member: &str) -> Result<Option<usize>> {
        let mut c = self.conn();
        Ok(c.zrevrank(key, member).await?)
    }

    pub async fn zrem(&self, key: &str, member: &str) -> Result<()> {
        let mut c = self.conn();
        let _: () = c.zrem(key, member).await?;
        Ok(())
    }

    /// 读取 Redis 服务端当前毫秒时间戳（用于排行榜同分先达排序）
    pub async fn current_redis_time_millis(&self) -> Result<i64> {
        let mut c = self.conn();
        let (secs, micros): (i64, i64) = redis::cmd("TIME").query_async(&mut c).await?;
        Ok(secs * 1000 + micros / 1000)
    }
}
