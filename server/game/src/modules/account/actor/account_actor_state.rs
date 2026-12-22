/// 账号 Actor 独占内存状态
#[derive(Clone, Debug)]
pub struct AccountActorState {
    pub account_id: String,
    pub login_name: String,
    pub session_id: i64,
    pub player_id: Option<i64>,
    pub logged_in_player: bool,
}
