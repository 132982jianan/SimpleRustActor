use crate::modules::config::ConfigModule;
use anyhow::{ensure, Result};
use arc_swap::ArcSwap;
use std::sync::Arc;

/// 全局常量配置快照（来自 GlobalConfig.xlsx）
#[derive(Clone, Debug)]
pub struct GlobalConfigSnapshot {
    pub init_beans: i64,
    pub init_score: i32,
    pub match_entry_fee: i64,
    pub win_reward_beans: i64,
    pub draw_refund_beans: i64,
    pub score_win_delta: i32,
    pub score_lose_delta: i32,
    pub score_draw_delta: i32,
    pub board_size: i32,
    pub replay_retention_hours: i32,
    pub chat_history_limit: i32,
    pub chat_max_content_len: i32,
    pub default_sector_id: i32,
    pub default_sector_name: String,
}

impl Default for GlobalConfigSnapshot {
    fn default() -> Self {
        Self {
            init_beans: 1000,
            init_score: 1000,
            match_entry_fee: 50,
            win_reward_beans: 0,
            draw_refund_beans: 0,
            score_win_delta: 10,
            score_lose_delta: -10,
            score_draw_delta: 0,
            board_size: 15,
            replay_retention_hours: 72,
            chat_history_limit: 50,
            chat_max_content_len: 200,
            default_sector_id: 1,
            default_sector_name: "1服".to_string(),
        }
    }
}

pub struct GlobalConfigModule {
    snapshot: ArcSwap<GlobalConfigSnapshot>,
}

impl GlobalConfigModule {
    pub fn new() -> Self {
        Self {
            snapshot: ArcSwap::from_pointee(GlobalConfigSnapshot::default()),
        }
    }

    pub fn get(&self) -> Arc<GlobalConfigSnapshot> {
        self.snapshot.load_full()
    }
}

impl Default for GlobalConfigModule {
    fn default() -> Self {
        Self::new()
    }
}

impl ConfigModule for GlobalConfigModule {
    fn name(&self) -> &'static str {
        "GlobalConfigModule"
    }

    fn validate(&self, tables: &cfg::Tables) -> Result<()> {
        let g = &tables.TbGlobalConfig.data;
        ensure!(g.boardSize >= 5 && g.boardSize <= 19, "非法棋盘尺寸: {}", g.boardSize);
        ensure!(g.matchEntryFee >= 0, "入场费不能为负");
        ensure!(g.replayRetentionHours > 0, "回放保留时长必须 > 0");
        ensure!(g.chatHistoryLimit > 0, "聊天记录上限必须 > 0");
        ensure!(g.chatMaxContentLen > 0, "聊天单条最大长度必须 > 0");
        Ok(())
    }

    fn apply(&self, tables: &Arc<cfg::Tables>) {
        let g = &tables.TbGlobalConfig.data;
        self.snapshot.store(Arc::new(GlobalConfigSnapshot {
            init_beans: g.initBeans,
            init_score: g.initScore,
            match_entry_fee: g.matchEntryFee,
            win_reward_beans: g.winRewardBeans,
            draw_refund_beans: g.drawRefundBeans,
            score_win_delta: g.scoreWinDelta,
            score_lose_delta: g.scoreLoseDelta,
            score_draw_delta: g.scoreDrawDelta,
            board_size: g.boardSize,
            replay_retention_hours: g.replayRetentionHours,
            chat_history_limit: g.chatHistoryLimit,
            chat_max_content_len: g.chatMaxContentLen,
            default_sector_id: g.defaultSectorId,
            default_sector_name: g.defaultSectorName.clone(),
        }));
    }
}
