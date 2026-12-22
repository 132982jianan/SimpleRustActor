use crate::mongo::DbDocument;
use bson::DateTime as BsonDateTime;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

/// 全服全局元数据与原子发号序列集合文档（_id 固定为 1）
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DbGlobal {
    #[serde(rename = "_id")]
    pub id: i32,
    pub code: i32,
    pub first_open_at: BsonDateTime,
    #[serde(default)]
    pub seq: HashMap<String, i64>,
}

impl DbGlobal {
    pub const ID: i32 = 1;
}

impl DbDocument for DbGlobal {
    type Id = i32;

    fn collection_name() -> &'static str {
        "Global"
    }

    fn id(&self) -> Self::Id {
        self.id
    }
}

/// 原子发号序列类型
#[derive(Clone, Copy, Debug)]
pub enum SeqType {
    Player,
    GomokuRoom,
    GomokuReplay,
}

impl SeqType {
    pub fn field_path(&self) -> &'static str {
        match self {
            SeqType::Player => "seq.Player",
            SeqType::GomokuRoom => "seq.GomokuRoom",
            SeqType::GomokuReplay => "seq.GomokuReplay",
        }
    }

    pub fn key(&self) -> &'static str {
        match self {
            SeqType::Player => "Player",
            SeqType::GomokuRoom => "GomokuRoom",
            SeqType::GomokuReplay => "GomokuReplay",
        }
    }
}
