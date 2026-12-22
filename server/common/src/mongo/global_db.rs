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
        let globalCollection = &Db::global().db_global;
        let globalDocument = if let Some(existingDocument) =
            globalCollection.find_by_id(DbGlobal::ID).await?
        {
            existingDocument
        } else {
            let nowMillis = GameClock::global().now_millis();
            let initialDocument = DbGlobal {
                id: DbGlobal::ID,
                code: 1,
                first_open_at: BsonDateTime::from_millis(nowMillis),
                seq: HashMap::new(),
            };
            let _ = globalCollection.insert(&initialDocument).await?;
            globalCollection
                .find_by_id(DbGlobal::ID)
                .await?
                .unwrap_or(initialDocument)
        };

        let _ = META.set(GlobalMeta {
            code: globalDocument.code,
            first_open_at_millis: globalDocument.first_open_at.timestamp_millis(),
        });
        info!(
            "GlobalDb 加载完成: code={}, firstOpenAt={}",
            globalDocument.code,
            globalDocument.first_open_at.timestamp_millis()
        );
        Ok(())
    }

    pub fn code() -> i32 {
        META.get().map(|globalMeta| globalMeta.code).unwrap_or(1)
    }

    pub fn first_open_at_millis() -> i64 {
        META.get()
            .map(|globalMeta| globalMeta.first_open_at_millis)
            .unwrap_or(0)
    }
}
