use crate::modules::game_time::model::{GameTimeOperation, GameTimeResponse, UpdateGameTimeRequest};
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::modules::game_time::{GameTimeOffsetManager, NodeTimeSyncResult, UpdateGameTimeResponse};
use common::proto::rpc::{CenterCleanExpiredGomokuReplaysAsk, DaemonUpdateGameTimeAsk};
use common::rpc::Cluster;
use common::service::Service;
use common::time::GameClock;
use tracing::{info, warn};

/// Insight 分布式逻辑时钟推进与清零重置服务
#[derive(Default, Injectable)]
pub struct InsightTimeService {
    // 逻辑时钟偏移持久化管理器：获取/释放 Redis 调时互斥锁并将新偏移量落盘至 Redis
    #[inject]
    game_time_offset_manager: Inject<GameTimeOffsetManager>,
}

impl InsightTimeService {

    /// 获取当前集群系统时间、逻辑时间、偏移量与业务日期快照
    pub fn get_game_time(&self) -> GameTimeResponse {
        let gameClock = GameClock::global();
        GameTimeResponse {
            system_time_millis: GameClock::system_millis(),
            game_time_millis: gameClock.now_millis(),
            offset_millis: gameClock.offset_millis(),
            day_key: gameClock.day_key(),
            timezone: GameClock::TIMEZONE_NAME.to_string(),
        }
    }

    /// 加分布式锁执行逻辑时间推进或清零重置，并全集群广播同步
    pub async fn update_game_time(
        &self,
        updateRequest: UpdateGameTimeRequest,
    ) -> UpdateGameTimeResponse {
        // 1. 尝试获取 Redis 分布式调时互斥锁，防止并发修改逻辑时间
        let lockAcquired = match self
            .game_time_offset_manager
            .try_acquire_update_lock()
            .await
        {
            Ok(acquired) => acquired,
            Err(lockError) => {
                return self.error_response(format!("获取调时锁失败: {lockError}"));
            }
        };
        if !lockAcquired {
            return self.error_response("已有调时操作正在执行，请稍后再试".to_string());
        }

        // 2. 执行逻辑时间计算、持久化与全集群广播，完成后释放互斥锁
        let updateResponse = self.do_update_game_time(updateRequest).await;
        self.game_time_offset_manager.release_update_lock().await;
        updateResponse
    }

    async fn do_update_game_time(
        &self,
        updateRequest: UpdateGameTimeRequest,
    ) -> UpdateGameTimeResponse {
        // 1. 解析调时指令并计算目标逻辑时钟偏移量与是否强制重置
        let gameClock = GameClock::global();
        let systemNowMillis = GameClock::system_millis();
        let currentOffsetMillis = gameClock.offset_millis();
        let currentGameNowMillis = systemNowMillis + currentOffsetMillis;
        let timeOperation = match updateRequest.operation.parse::<GameTimeOperation>() {
            Ok(parsedOperation) => parsedOperation,
            Err(parseError) => return self.error_response(parseError),
        };
        let operationName = timeOperation.as_str();

        let (newOffsetMillis, forceReset) = match timeOperation {
            GameTimeOperation::Reset => (0i64, true),
            GameTimeOperation::AddHours => {
                let deltaHours = updateRequest.delta_hours.unwrap_or(0);
                if deltaHours <= 0 {
                    return self.error_response("ADD_HOURS 必须提供正数 deltaHours".to_string());
                }
                (currentOffsetMillis + deltaHours * 3_600_000, false)
            }
            GameTimeOperation::NextDay => {
                let targetMillis = gameClock.next_day_zero_millis();
                ((targetMillis - systemNowMillis).max(currentOffsetMillis), false)
            }
            GameTimeOperation::NextWeek => {
                let targetMillis = gameClock.next_monday_zero_millis();
                ((targetMillis - systemNowMillis).max(currentOffsetMillis), false)
            }
            GameTimeOperation::Set => {
                let Some(targetMillis) = updateRequest.target_time_millis else {
                    return self.error_response("SET 必须提供 targetTimeMillis".to_string());
                };
                if targetMillis < currentGameNowMillis {
                    return self.error_response(
                        "SET 目标时间不能早于当前逻辑时间（回拨请使用 RESET）".to_string(),
                    );
                }
                ((targetMillis - systemNowMillis).max(0), false)
            }
        };

        // 2. 若为清零回拨，先同步通知 Center 清理回拨前已过期的五子棋棋谱以防复活
        if forceReset {
            match Cluster::call_center(|mut centerClient| async move {
                centerClient
                    .clean_expired_gomoku_replays(Cluster::request(
                        CenterCleanExpiredGomokuReplaysAsk {
                            cutoff_millis: currentGameNowMillis,
                        },
                    ))
                    .await
            })
            .await
            {
                Some(cleanAnswer) => {
                    info!(
                        "时钟重置前已同步清理过期五子棋棋谱: cutoff={}ms, deleted={}",
                        currentGameNowMillis, cleanAnswer.deleted_count
                    );
                }
                None => {
                    warn!("时钟重置前通知 Center 清理过期棋谱未返回结果（Center 可能未在线）");
                }
            }
        }

        // 3. 将新偏移量持久化至 Redis 并立即应用到本节点时钟
        if let Err(saveError) = self
            .game_time_offset_manager
            .save_offset_to_redis(newOffsetMillis)
            .await
        {
            return self.error_response(format!("持久化时间偏移到 Redis 失败: {saveError}"));
        }

        let _ = gameClock.apply_offset(newOffsetMillis, forceReset);

        // 4. 并发广播给全集群所有节点应用新逻辑时间偏移并汇总同步结果
        let daemonResults = Cluster::call_all_daemon(move |mut daemonClient| async move {
            daemonClient
                .update_game_time(Cluster::request(DaemonUpdateGameTimeAsk {
                    offset_millis: newOffsetMillis,
                    force_reset: forceReset,
                }))
                .await
        })
        .await;

        let mut allNodesApplied = true;
        let mut nodeSyncResults = Vec::with_capacity(daemonResults.len());
        for (nodeInfo, callResult) in daemonResults {
            match callResult {
                Ok(updateAnswer) => {
                    if !updateAnswer.applied {
                        allNodesApplied = false;
                    }
                    nodeSyncResults.push(NodeTimeSyncResult {
                        node_kind: updateAnswer.node_kind,
                        node_id: updateAnswer.node_id,
                        applied: updateAnswer.applied,
                        current_offset_millis: updateAnswer.current_offset_millis,
                        current_game_time_millis: updateAnswer.current_game_time_millis,
                        message: updateAnswer.message,
                    });
                }
                Err(errorMessage) => {
                    allNodesApplied = false;
                    nodeSyncResults.push(NodeTimeSyncResult {
                        node_kind: nodeInfo.kind.as_str().to_string(),
                        node_id: nodeInfo.node_id.id(),
                        applied: false,
                        current_offset_millis: 0,
                        current_game_time_millis: 0,
                        message: errorMessage,
                    });
                }
            }
        }

        UpdateGameTimeResponse {
            success: allNodesApplied,
            message: if allNodesApplied {
                format!("全集群逻辑时间已更新 ({operationName})")
            } else {
                format!("部分节点时间同步失败 ({operationName})")
            },
            system_time_millis: GameClock::system_millis(),
            game_time_millis: gameClock.now_millis(),
            offset_millis: gameClock.offset_millis(),
            day_key: gameClock.day_key(),
            nodes: nodeSyncResults,
        }
    }

    fn error_response(&self, message: String) -> UpdateGameTimeResponse {
        let gameClock = GameClock::global();
        UpdateGameTimeResponse {
            success: false,
            message,
            system_time_millis: GameClock::system_millis(),
            game_time_millis: gameClock.now_millis(),
            offset_millis: gameClock.offset_millis(),
            day_key: gameClock.day_key(),
            nodes: Vec::new(),
        }
    }
}

#[async_trait]
impl Service for InsightTimeService {}
