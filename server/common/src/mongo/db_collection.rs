use crate::mongo::DbDocument;
use anyhow::Result;
use bson::{doc, Bson, Document};
use mongodb::error::{ErrorKind, WriteFailure};
use mongodb::options::ReturnDocument;
use mongodb::{Collection, Database};
use std::marker::PhantomData;

/// 泛型 MongoDB 集合无锁原子操作封装（对齐 SimpleKtActor DbCollection）
pub struct DbCollection<D: DbDocument> {
    collection: Collection<D>,
    raw_doc_collection: Collection<Document>,
    _marker: PhantomData<D>,
}

impl<D: DbDocument> Clone for DbCollection<D> {
    fn clone(&self) -> Self {
        Self {
            collection: self.collection.clone(),
            raw_doc_collection: self.raw_doc_collection.clone(),
            _marker: PhantomData,
        }
    }
}

impl<D: DbDocument> DbCollection<D> {
    pub fn new(database: &Database) -> Self {
        let name = D::collection_name();
        Self {
            collection: database.collection::<D>(name),
            raw_doc_collection: database.collection::<Document>(name),
            _marker: PhantomData,
        }
    }

    pub fn raw(&self) -> &Collection<D> {
        &self.collection
    }

    pub async fn find_by_id(&self, id: D::Id) -> Result<Option<D>> {
        let filter = doc! { "_id": id.into() };
        Ok(self.collection.find_one(filter).await?)
    }

    /// 原子插入：主键冲突（11000）收敛返回 Ok(false)
    pub async fn insert(&self, data: &D) -> Result<bool> {
        match self.collection.insert_one(data).await {
            Ok(_) => Ok(true),
            Err(err) => {
                if let ErrorKind::Write(WriteFailure::WriteError(ref we)) = *err.kind {
                    if we.code == 11000 {
                        return Ok(false);
                    }
                }
                Err(err.into())
            }
        }
    }

    /// 全文档覆盖写入（upsert）
    pub async fn replace(&self, data: &D) -> Result<()> {
        let filter = doc! { "_id": data.id().into() };
        self.collection.replace_one(filter, data).upsert(true).await?;
        Ok(())
    }

    /// 仅当目标字段尚未赋值（null 或不存在）时原子写入一次
    pub async fn set_once(&self, id: D::Id, field: &str, value: Bson) -> Result<bool> {
        let filter = doc! {
            "_id": id.into(),
            "$or": [
                { field: Bson::Null },
                { field: { "$exists": false } }
            ]
        };
        let update = doc! { "$set": { field: value } };
        let res = self.collection.update_one(filter, update).await?;
        Ok(res.modified_count > 0)
    }

    /// 原子自增指定数值字段并返回自增后的最新值（支持嵌套路径如 `seq.Player`）
    pub async fn inc(&self, id: D::Id, field_path: &str, delta: i64) -> Result<i64> {
        let filter = doc! { "_id": id.into() };
        let update = doc! { "$inc": { field_path: delta } };
        let updated = self
            .raw_doc_collection
            .find_one_and_update(filter, update)
            .return_document(ReturnDocument::After)
            .upsert(true)
            .await?;

        let doc = updated.ok_or_else(|| anyhow::anyhow!("inc 未返回更新后文档"))?;
        let mut cur: &Document = &doc;
        let parts: Vec<&str> = field_path.split('.').collect();
        for part in &parts[..parts.len() - 1] {
            cur = cur
                .get_document(*part)
                .map_err(|e| anyhow::anyhow!("读取嵌套字段 {field_path} 失败: {e}"))?;
        }
        let leaf = parts[parts.len() - 1];
        let val = cur
            .get_i64(leaf)
            .or_else(|_| cur.get_i32(leaf).map(|v| v as i64))
            .map_err(|e| anyhow::anyhow!("读取自增字段 {field_path} 失败: {e}"))?;
        Ok(val)
    }

    /// 跨服原子占位原语：仅当 `null_field` 为 null 或不存在时原子写入 `$set`
    pub async fn find_one_null_and_update(
        &self,
        id: D::Id,
        null_field: &str,
        set_doc: Document,
    ) -> Result<Option<D>> {
        let filter = doc! {
            "_id": id.into(),
            "$or": [
                { null_field: Bson::Null },
                { null_field: { "$exists": false } }
            ]
        };
        let update = doc! { "$set": set_doc };
        let res = self
            .collection
            .find_one_and_update(filter, update)
            .return_document(ReturnDocument::After)
            .await?;
        Ok(res)
    }

    /// 通用条件原子更新并返回更新后文档（如过期占位清理）
    pub async fn find_one_and_update(
        &self,
        filter: Document,
        update: Document,
    ) -> Result<Option<D>> {
        let res = self
            .collection
            .find_one_and_update(filter, update)
            .return_document(ReturnDocument::After)
            .await?;
        Ok(res)
    }

    pub async fn update_one(&self, filter: Document, update: Document) -> Result<u64> {
        let res = self.collection.update_one(filter, update).await?;
        Ok(res.modified_count)
    }

    pub async fn delete_many(&self, filter: Document) -> Result<u64> {
        let res = self.collection.delete_many(filter).await?;
        Ok(res.deleted_count)
    }
}
