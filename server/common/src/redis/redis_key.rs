use std::collections::HashSet;

/// 全局 Redis Key 定义（启动期强制校验零重复）
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub enum RedisKey {
    RankPlayerMetaHash,
    OnlinePlayerHash,
    GameTimeOffset,
    Lock,
}

impl RedisKey {
    pub fn key(&self) -> &'static str {
        match self {
            RedisKey::RankPlayerMetaHash => "game:rank:meta",
            RedisKey::OnlinePlayerHash => "game:online:players",
            RedisKey::GameTimeOffset => "game:time_offset",
            RedisKey::Lock => "game:lock:",
        }
    }

    pub fn all() -> &'static [RedisKey] {
        &[
            RedisKey::RankPlayerMetaHash,
            RedisKey::OnlinePlayerHash,
            RedisKey::GameTimeOffset,
            RedisKey::Lock,
        ]
    }

    pub fn validate_unique() {
        let mut seenKeys = HashSet::new();
        for redisKey in Self::all() {
            assert!(
                seenKeys.insert(redisKey.key()),
                "RedisKey 存在重复定义: {}",
                redisKey.key()
            );
        }
    }
}
