use common::db::DbAccount;

/// 账号 Actor 独占内存状态（对齐 SimpleKtActor AccountActorState）
#[derive(Clone, Debug)]
pub struct AccountActorState {
    pub db_account: DbAccount,
    pub session_id: i64,
    pub player_id: Option<i64>,
}
