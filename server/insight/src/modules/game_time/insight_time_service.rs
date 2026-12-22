use crate::modules::game_time::model::{GameTimeResponse, UpdateGameTimeRequest};
use async_trait::async_trait;
use common::modules::game_time::{GameTimeOffsetManager, NodeTimeSyncResult, UpdateGameTimeResponse};
use common::proto::rpc::{CenterCleanExpiredGomokuReplaysAsk, DaemonUpdateGameTimeAsk};
use common::rpc::Cluster;
use common::service::Service;
use common::time::GameClock;
use tracing::{info, warn};

/// Insight 分布式逻辑时钟推进与清零重置服务
pub struct InsightTimeService;

impl InsightTimeService {
    pub fn new() -> Self {
        Self
    }

    pub fn get_game_time(&self) -> GameTimeResponse {
        let clock = GameClock::global();
        GameTimeResponse {
            system_time_millis: GameClock::system_millis(),
            game_time_millis: clock.now_millis(),
            offset_millis: clock.offset_millis(),
            day_key: clock.day_key(),
            timezone: "Asia/Shanghai".to_string(),
        }
    }

    pub async fn update_game_time(&self, req: UpdateGameTimeRequest) -> UpdateGameTimeResponse {
        let locked = match GameTimeOffsetManager::try_acquire_update_lock().await {
            Ok(v) => v,
            Err(err) => {
                return self.error_resp(format!("获取调时锁失败: {err}"));
            }
        };
        if !locked {
            return self.error_resp("已有调时操作正在执行，请稍后再试".to_string());
        }

        let resp = self.do_update_game_time(req).await;
        GameTimeOffsetManager::release_update_lock().await;
        resp
    }

    async fn do_update_game_time(&self, req: UpdateGameTimeRequest) -> UpdateGameTimeResponse {
        let clock = GameClock::global();
        let sys_now = GameClock::system_millis();
        let current_offset = clock.offset_millis();
        let current_game_now = sys_now + current_offset;
        let op = req.operation.trim().to_ascii_uppercase();

        let (new_offset, force_reset) = match op.as_str() {
            "RESET" => (0i64, true),
            "ADD_HOURS" => {
                let hours = req.delta_hours.unwrap_or(0);
                if hours <= 0 {
                    return self.error_resp("ADD_HOURS 必须提供正数 deltaHours".to_string());
                }
                (current_offset + hours * 3_600_000, false)
            }
            "NEXT_DAY" => {
                let target = clock.next_day_zero_millis();
                ((target - sys_now).max(current_offset), false)
            }
            "NEXT_WEEK" => {
                let target = clock.next_monday_zero_millis();
                ((target - sys_now).max(current_offset), false)
            }
            "SET" => {
                let Some(target) = req.target_time_millis else {
                    return self.error_resp("SET 必须提供 targetTimeMillis".to_string());
                };
                if target < current_game_now {
                    return self.error_resp("SET 目标时间不能早于当前逻辑时间（回拨请使用 RESET）".to_string());
                }
                ((target - sys_now).max(0), false)
            }
            other => {
                return self.error_resp(format!("不支持的调时操作: {other}"));
            }
        };

        // 重置回拨前必须先同步触发 Center 按回拨前逻辑时间清理已过期五子棋棋谱，防止过期棋谱复活
        if force_reset {
            match Cluster::call_center(|mut c| async move {
                c.clean_expired_gomoku_replays(Cluster::request(
                    CenterCleanExpiredGomokuReplaysAsk {
                        cutoff_millis: current_game_now,
                    },
                ))
                .await
            })
            .await
            {
                Some(ans) => {
                    info!(
                        "时钟重置前已同步清理过期五子棋棋谱: cutoff={}ms, deleted={}",
                        current_game_now, ans.deleted_count
                    );
                }
                None => {
                    warn!("时钟重置前通知 Center 清理过期棋谱未返回结果（Center 可能未在线）");
                }
            }
        }

        if let Err(err) = GameTimeOffsetManager::save_offset_to_redis(new_offset).await {
            return self.error_resp(format!("持久化时间偏移到 Redis 失败: {err}"));
        }

        let _ = clock.apply_offset(new_offset, force_reset);

        let daemon_results = Cluster::call_all_daemon(move |mut client| async move {
            client
                .update_game_time(Cluster::request(DaemonUpdateGameTimeAsk {
                    offset_millis: new_offset,
                    force_reset,
                }))
                .await
        })
        .await;

        let mut all_ok = true;
        let mut nodes = Vec::with_capacity(daemon_results.len());
        for (node, res) in daemon_results {
            match res {
                Ok(ans) => {
                    if !ans.applied {
                        all_ok = false;
                    }
                    nodes.push(NodeTimeSyncResult {
                        node_kind: ans.node_kind,
                        node_id: ans.node_id,
                        applied: ans.applied,
                        current_offset_millis: ans.current_offset_millis,
                        current_game_time_millis: ans.current_game_time_millis,
                        message: ans.message,
                    });
                }
                Err(err) => {
                    all_ok = false;
                    nodes.push(NodeTimeSyncResult {
                        node_kind: node.kind.as_str().to_string(),
                        node_id: node.node_id.id(),
                        applied: false,
                        current_offset_millis: 0,
                        current_game_time_millis: 0,
                        message: err,
                    });
                }
            }
        }

        UpdateGameTimeResponse {
            success: all_ok,
            message: if all_ok {
                format!("全集群逻辑时间已更新 ({op})")
            } else {
                format!("部分节点时间同步失败 ({op})")
            },
            system_time_millis: GameClock::system_millis(),
            game_time_millis: clock.now_millis(),
            offset_millis: clock.offset_millis(),
            day_key: clock.day_key(),
            nodes,
        }
    }

    fn error_resp(&self, message: String) -> UpdateGameTimeResponse {
        let clock = GameClock::global();
        UpdateGameTimeResponse {
            success: false,
            message,
            system_time_millis: GameClock::system_millis(),
            game_time_millis: clock.now_millis(),
            offset_millis: clock.offset_millis(),
            day_key: clock.day_key(),
            nodes: Vec::new(),
        }
    }
}

impl Default for InsightTimeService {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for InsightTimeService {
    fn name(&self) -> &'static str {
        "InsightTimeService"
    }
}
