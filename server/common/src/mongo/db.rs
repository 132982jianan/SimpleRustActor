use crate::db::{DbAccount, DbGlobal, DbGomokuReplay, DbPlayer};
use crate::mongo::{DbCollection, Mongo};
use anyhow::Result;
use bson::doc;
use mongodb::IndexModel;
use once_cell::sync::OnceCell;
use std::sync::Arc;
use tracing::info;

/// 全局 MongoDB 集合访问门面（含启动期索引建立）
pub struct Db {
    pub db_global: DbCollection<DbGlobal>,
    pub db_account: DbCollection<DbAccount>,
    pub db_player: DbCollection<DbPlayer>,
    pub db_gomoku_replay: DbCollection<DbGomokuReplay>,
}

static GLOBAL_DB: OnceCell<Arc<Db>> = OnceCell::new();

impl Db {
    pub fn global() -> &'static Arc<Self> {
        GLOBAL_DB.get().expect("Db 尚未启动")
    }

    pub async fn start() -> Result<Arc<Self>> {
        let database = Mongo::global().database();
        let dbFacade = Arc::new(Self {
            db_global: DbCollection::new(database),
            db_account: DbCollection::new(database),
            db_player: DbCollection::new(database),
            db_gomoku_replay: DbCollection::new(database),
        });

        // 建立 GomokuReplay 复合查询索引与过期清理索引
        let replayCollection = dbFacade.db_gomoku_replay.raw();
        let indexes = vec![
            IndexModel::builder()
                .keys(doc! {
                    DbGomokuReplay::FIELD_BLACK_PLAYER_ID: 1,
                    DbGomokuReplay::FIELD_ENDED_AT: -1
                })
                .build(),
            IndexModel::builder()
                .keys(doc! {
                    DbGomokuReplay::FIELD_WHITE_PLAYER_ID: 1,
                    DbGomokuReplay::FIELD_ENDED_AT: -1
                })
                .build(),
            IndexModel::builder()
                .keys(doc! { DbGomokuReplay::FIELD_EXPIRE_AT: 1 })
                .build(),
        ];
        replayCollection.create_indexes(indexes).await?;

        let _ = GLOBAL_DB.set(dbFacade.clone());
        info!("Db 集合与索引初始化完成");
        Ok(dbFacade)
    }
}
