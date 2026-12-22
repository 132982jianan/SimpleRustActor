use bson::Bson;
use serde::de::DeserializeOwned;
use serde::Serialize;

/// MongoDB 顶层独立集合文档 Trait
pub trait DbDocument: Serialize + DeserializeOwned + Unpin + Send + Sync + 'static {
    type Id: Into<Bson> + Clone + Send + Sync + 'static;

    fn collection_name() -> &'static str;
    fn id(&self) -> Self::Id;
}
