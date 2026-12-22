use crate::mongo::DbDocument;
use bson::DateTime as BsonDateTime;
use serde::{Deserialize, Serialize};

/// 跨服原子登录占位账号集合文档
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DbAccount {
    #[serde(rename = "_id")]
    pub account_id: String,
    pub login_name: String,
    #[serde(default)]
    pub game_node_id: Option<i32>,
    #[serde(default)]
    pub login_at: Option<BsonDateTime>,
    #[serde(default)]
    pub player_id: i64,
    #[serde(default)]
    pub created_at: Option<BsonDateTime>,
}

impl DbDocument for DbAccount {
    type Id = String;

    fn collection_name() -> &'static str {
        "Account"
    }

    fn id(&self) -> Self::Id {
        self.account_id.clone()
    }
}
