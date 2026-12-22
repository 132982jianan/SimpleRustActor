use crate::context::NodeContext;
use crate::db::{DbGlobal, SeqType};
use crate::modules::id::{IdGroup, PlayerId};
use crate::mongo::{Db, GlobalDb};
use crate::service::{Service, ServiceOrder};
use anyhow::Result;
use async_trait::async_trait;
use once_cell::sync::OnceCell;

/// 分布式发号服务（MongoDB 原子发号 + 内存 IdGroup 发号）
pub struct IdService {
    chat_id_group: OnceCell<IdGroup>,
    session_id_group: OnceCell<IdGroup>,
}

impl IdService {
    pub fn new() -> Self {
        Self {
            chat_id_group: OnceCell::new(),
            session_id_group: OnceCell::new(),
        }
    }

    fn compute_node_group(saltValue: i32) -> i32 {
        let selfNodeInfo = NodeContext::self_node_info();
        let nodeIdValue = selfNodeInfo.node_id.id();
        assert!(
            (1..=63).contains(&nodeIdValue),
            "节点编号超出范围(1..63): {nodeIdValue}"
        );
        ((selfNodeInfo.kind.ordinal() & 0x7) << 7)
            | ((saltValue & 0x1) << 6)
            | (nodeIdValue & 0x3f)
    }

    /// 生成基于本节点分组的全局唯一聊天消息 ID
    pub fn new_chat_id(&self) -> i64 {
        self.chat_id_group
            .get_or_init(|| IdGroup::new(Self::compute_node_group(0)))
            .gen_id()
    }

    /// 生成基于本节点分组的全局唯一会话 ID
    pub fn new_session_id(&self) -> i64 {
        self.session_id_group
            .get_or_init(|| IdGroup::new(Self::compute_node_group(1)))
            .gen_id()
    }

    /// 通过 MongoDB 原子自增序列分配全局唯一玩家 ID
    pub async fn new_player_id(&self) -> Result<PlayerId> {
        let sequenceValue = Db::global()
            .db_global
            .inc(DbGlobal::ID, SeqType::Player.field_path(), 1)
            .await?;
        Ok(PlayerId::gen_player_id(sequenceValue, GlobalDb::code()))
    }

    /// 通过 MongoDB 原子自增序列分配全局唯一五子棋房间 ID
    pub async fn new_gomoku_room_id(&self) -> Result<i64> {
        Db::global()
            .db_global
            .inc(DbGlobal::ID, SeqType::GomokuRoom.field_path(), 1)
            .await
    }

    /// 通过 MongoDB 原子自增序列分配全局唯一五子棋棋谱回放 ID
    pub async fn new_gomoku_replay_id(&self) -> Result<i64> {
        Db::global()
            .db_global
            .inc(DbGlobal::ID, SeqType::GomokuReplay.field_path(), 1)
            .await
    }
}

impl Default for IdService {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for IdService {
    fn order(&self) -> ServiceOrder {
        ServiceOrder::Core
    }
}
