use crate::modules::config::ConfigModule;
use anyhow::{ensure, Result};
use arc_swap::ArcSwap;
use std::sync::Arc;

/// 五子棋房间规则配置快照（来自 GlobalConfig.xlsx，支持全服热重载）
#[derive(Clone, Debug)]
pub struct RoomConfigSnapshot {
    pub board_size: i32,
    pub match_entry_fee: i64,
    pub win_reward_beans: i64,
    pub draw_refund_beans: i64,
    pub score_win_delta: i32,
    pub score_lose_delta: i32,
    pub score_draw_delta: i32,
    pub replay_retention_hours: i32,
    pub chat_history_limit: usize,
    pub chat_max_content_len: usize,
}

impl Default for RoomConfigSnapshot {
    fn default() -> Self {
        Self {
            board_size: 15,
            match_entry_fee: 50,
            win_reward_beans: 0,
            draw_refund_beans: 0,
            score_win_delta: 10,
            score_lose_delta: -10,
            score_draw_delta: 0,
            replay_retention_hours: 72,
            chat_history_limit: 50,
            chat_max_content_len: 200,
        }
    }
}

pub struct RoomConfigModule {
    snapshot: ArcSwap<RoomConfigSnapshot>,
}

impl RoomConfigModule {
    pub fn new() -> Self {
        Self {
            snapshot: ArcSwap::from_pointee(RoomConfigSnapshot::default()),
        }
    }

    pub fn get(&self) -> Arc<RoomConfigSnapshot> {
        self.snapshot.load_full()
    }
}

impl Default for RoomConfigModule {
    fn default() -> Self {
        Self::new()
    }
}

impl ConfigModule for RoomConfigModule {
    fn name(&self) -> &'static str {
        "RoomConfigModule"
    }

    fn validate(&self, tables: &cfg::Tables) -> Result<()> {
        let g = &tables.TbGlobalConfig.data;
        ensure!(g.boardSize >= 5 && g.boardSize <= 19, "棋盘边长非法: {}", g.boardSize);
        ensure!(g.replayRetentionHours > 0, "回放保留小时数必须 > 0");
        Ok(())
    }

    fn apply(&self, tables: &Arc<cfg::Tables>) {
        let g = &tables.TbGlobalConfig.data;
        self.snapshot.store(Arc::new(RoomConfigSnapshot {
            board_size: g.boardSize,
            match_entry_fee: g.matchEntryFee,
            win_reward_beans: g.winRewardBeans,
            draw_refund_beans: g.drawRefundBeans,
            score_win_delta: g.scoreWinDelta,
            score_lose_delta: g.scoreLoseDelta,
            score_draw_delta: g.scoreDrawDelta,
            replay_retention_hours: g.replayRetentionHours,
            chat_history_limit: g.chatHistoryLimit.max(1) as usize,
            chat_max_content_len: g.chatMaxContentLen.max(1) as usize,
        }));
    }
}
