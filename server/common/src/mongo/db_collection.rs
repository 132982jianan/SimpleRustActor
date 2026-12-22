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
        let collectionName = D::collection_name();
        Self {
            collection: database.collection::<D>(collectionName),
            raw_doc_collection: database.collection::<Document>(collectionName),
            _marker: PhantomData,
        }
    }

    pub fn raw(&self) -> &Collection<D> {
        &self.collection
    }

    pub async fn find_by_id(&self, documentId: D::Id) -> Result<Option<D>> {
        let filterDocument = doc! { "_id": documentId.into() };
        Ok(self.collection.find_one(filterDocument).await?)
    }

    /// 原子插入：主键冲突（11000）收敛返回 Ok(false)
    pub async fn insert(&self, documentData: &D) -> Result<bool> {
        match self.collection.insert_one(documentData).await {
            Ok(_) => Ok(true),
            Err(mongoError) => {
                if let ErrorKind::Write(WriteFailure::WriteError(ref writeError)) = *mongoError.kind
                {
                    if writeError.code == 11000 {
                        return Ok(false);
                    }
                }
                Err(mongoError.into())
            }
        }
    }

    /// 全文档覆盖写入（upsert）
    pub async fn replace(&self, documentData: &D) -> Result<()> {
        let filterDocument = doc! { "_id": documentData.id().into() };
        self.collection
            .replace_one(filterDocument, documentData)
            .upsert(true)
            .await?;
        Ok(())
    }

    /// 带条件乐观锁的全文档覆盖写入（upsert = false，对齐 KT DbCollection.replaceOne）
    pub async fn replace_one_conditional(
        &self,
        filterDocument: Document,
        documentData: &D,
    ) -> Result<bool> {
        let replaceResult = self
            .collection
            .replace_one(filterDocument, documentData)
            .upsert(false)
            .await?;
        Ok(replaceResult.matched_count > 0)
    }

    /// 仅当目标字段尚未赋值（null 或不存在）时原子写入一次
    pub async fn set_once(
        &self,
        documentId: D::Id,
        fieldName: &str,
        fieldValue: Bson,
    ) -> Result<bool> {
        let filterDocument = doc! {
            "_id": documentId.into(),
            "$or": [
                { fieldName: Bson::Null },
                { fieldName: { "$exists": false } }
            ]
        };
        let updateDocument = doc! { "$set": { fieldName: fieldValue } };
        let updateResult = self
            .collection
            .update_one(filterDocument, updateDocument)
            .await?;
        Ok(updateResult.modified_count > 0)
    }

    /// 原子自增指定数值字段并返回自增后的最新值（支持嵌套路径如 `seq.Player`）
    pub async fn inc(&self, documentId: D::Id, fieldPath: &str, deltaValue: i64) -> Result<i64> {
        let filterDocument = doc! { "_id": documentId.into() };
        let updateDocument = doc! { "$inc": { fieldPath: deltaValue } };
        let updatedDocumentOption = self
            .raw_doc_collection
            .find_one_and_update(filterDocument, updateDocument)
            .return_document(ReturnDocument::After)
            .upsert(true)
            .await?;

        let updatedDocument =
            updatedDocumentOption.ok_or_else(|| anyhow::anyhow!("inc 未返回更新后文档"))?;
        let mut currentDocument: &Document = &updatedDocument;
        let pathSegments: Vec<&str> = fieldPath.split('.').collect();
        for segment in &pathSegments[..pathSegments.len() - 1] {
            currentDocument = currentDocument
                .get_document(*segment)
                .map_err(|error| anyhow::anyhow!("读取嵌套字段 {fieldPath} 失败: {error}"))?;
        }
        let leafFieldName = pathSegments[pathSegments.len() - 1];
        let incrementedValue = currentDocument
            .get_i64(leafFieldName)
            .or_else(|_| {
                currentDocument
                    .get_i32(leafFieldName)
                    .map(|value| value as i64)
            })
            .map_err(|error| anyhow::anyhow!("读取自增字段 {fieldPath} 失败: {error}"))?;
        Ok(incrementedValue)
    }

    /// 跨服原子占位原语（对齐 KT DbCollection.findOneNullAndUpdate）：
    /// 条件：`_id == documentId AND (fieldName == compareValue OR fieldName == null OR fieldName 不存在)`
    /// 动作：原子 `$set: setDocument`，返回更新后的最新文档。
    pub async fn find_one_null_and_update(
        &self,
        documentId: D::Id,
        fieldName: &str,
        compareValue: Bson,
        setDocument: Document,
    ) -> Result<Option<D>> {
        let filterDocument = doc! {
            "_id": documentId.into(),
            "$or": [
                { fieldName: compareValue },
                { fieldName: Bson::Null },
                { fieldName: { "$exists": false } }
            ]
        };
        let updateDocument = doc! { "$set": setDocument };
        let updatedDocument = self
            .collection
            .find_one_and_update(filterDocument, updateDocument)
            .return_document(ReturnDocument::After)
            .await?;
        Ok(updatedDocument)
    }

    /// 通用条件原子更新并返回更新后文档（如过期占位清理）
    pub async fn find_one_and_update(
        &self,
        filterDocument: Document,
        updateDocument: Document,
    ) -> Result<Option<D>> {
        let updatedDocument = self
            .collection
            .find_one_and_update(filterDocument, updateDocument)
            .return_document(ReturnDocument::After)
            .await?;
        Ok(updatedDocument)
    }

    pub async fn update_one(
        &self,
        filterDocument: Document,
        updateDocument: Document,
    ) -> Result<u64> {
        let updateResult = self
            .collection
            .update_one(filterDocument, updateDocument)
            .await?;
        Ok(updateResult.modified_count)
    }

    pub async fn delete_many(&self, filterDocument: Document) -> Result<u64> {
        let deleteResult = self.collection.delete_many(filterDocument).await?;
        Ok(deleteResult.deleted_count)
    }
}
