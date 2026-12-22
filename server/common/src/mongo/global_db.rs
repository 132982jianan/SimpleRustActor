use crate::db::DbGlobal;
use crate::mongo::Db;
use crate::time::GameClock;
use anyhow::Result;
use bson::DateTime as BsonDateTime;
use once_cell::sync::OnceCell;
use std::collections::HashMap;
use tracing::info;

/// 全服共享分区码与开服时间元数据缓存（启动期从 Global 集合加载或首次初始化）
pub struct GlobalDb;

#[derive(Clone, Debug)]
struct GlobalMeta {
    code: i32,
    first_open_at_millis: i64,
}

static META: OnceCell<GlobalMeta> = OnceCell::new();

impl GlobalDb {
    pub async fn load() -> Result<()> {
        let col = &Db::global().db_global;
        let doc = if let Some(existing) = col.find_by_id(DbGlobal::ID).await? {
            existing
        } else {
            let now_ms = GameClock::global().now_millis();
            let initial = DbGlobal {
                id: DbGlobal::ID,
                code: 1,
                first_open_at: BsonDateTime::from_millis(now_ms),
                seq: HashMap::new(),
            };
            let _ = col.insert(&initial).await?;
            col.find_by_id(DbGlobal::ID)
                .await?
                .unwrap_or(initial)
        };

        let _ = META.set(GlobalMeta {
            code: doc.code,
            first_open_at_millis: doc.first_open_at.timestamp_millis(),
        });
        info!(
            "GlobalDb 加载完成: code={}, firstOpenAt={}",
            doc.code,
            doc.first_open_at.timestamp_millis()
        );
        Ok(())
    }

    pub fn code() -> i32 {
        META.get().map(|m| m.code).unwrap_or(1)
    }

    pub fn first_open_at_millis() -> i64 {
        META.get().map(|m| m.first_open_at_millis).unwrap_or(0)
    }
}
