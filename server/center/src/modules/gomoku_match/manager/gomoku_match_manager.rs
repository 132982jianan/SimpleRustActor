use crate::modules::gomoku_match::actor::{GomokuMatchActor, MatchQueueEntry};
use crate::modules::gomoku_room_mgr::GomokuRoomMgrService;
use common::context::NodeKind;
use common::di::{Inject, Injectable};
use common::modules::id::IdService;
use common::nacos::NacosServiceDiscovery;
use common::proto::proto::ErrorCode;
use common::proto::rpc::{
    CenterCancelGomokuMatchAnswer, CenterCancelGomokuMatchAsk, CenterJoinGomokuMatchAnswer,
    CenterJoinGomokuMatchAsk, GameGomokuMatchSuccessAsk, GomokuRoomCreateAsk, GomokuRoomPlayerInit,
};
use common::rpc::Cluster;
use rand::Rng;
use tracing::{info, warn};

/// 五子棋匹配队列核心管理器（在 GomokuMatchActor 邮箱内串行执行，通过 #[inject] 自动注入依赖）
#[derive(Default, Injectable)]
pub struct GomokuMatchManager {
    // 五子棋房间总控服务：匹配成局后登记房间路由、轮询分配 Room 节点并记录玩家房间归属
    #[inject]
    gomoku_room_mgr_service: Inject<GomokuRoomMgrService>,
    // 分布式发号器服务：成局建房时生成全局唯一 roomId
    #[inject]
    id_service: Inject<IdService>,
}

impl GomokuMatchManager {
    /// 处理玩家加入五子棋匹配队列，满两人时分配 Room 节点建房并通知双方
    pub async fn handle_join(
        &self,
        gomokuMatchActor: &mut GomokuMatchActor,
        centerJoinGomokuMatchAsk: CenterJoinGomokuMatchAsk,
    ) -> Result<CenterJoinGomokuMatchAnswer, String> {
        // 1. 校验玩家摘要参数、重复入队及是否已在活跃对局房间
        let matchState = gomokuMatchActor.state_or_insert_with(Default::default);
        let Some(playerBrief) = centerJoinGomokuMatchAsk.brief else {
            return Ok(CenterJoinGomokuMatchAnswer {
                code: ErrorCode::ErrInvalidParam as i32,
                queue_size: matchState.queue.len() as i32,
            });
        };
        let playerId = playerBrief.player_id;
        if matchState.queued_player_ids.contains(&playerId) {
            return Ok(CenterJoinGomokuMatchAnswer {
                code: ErrorCode::MatchAlreadyInQueue as i32,
                queue_size: matchState.queue.len() as i32,
            });
        }

        if let Some(roomRouteAnswer) = self
            .gomoku_room_mgr_service
            .call_gomoku_room_mgr_actor_query_player(playerId)
            .await
        {
            if roomRouteAnswer.in_room {
                return Ok(CenterJoinGomokuMatchAnswer {
                    code: ErrorCode::MatchAlreadyInRoom as i32,
                    queue_size: matchState.queue.len() as i32,
                });
            }
        }

        // 2. 将玩家加入等待队列，队列满 2 人时弹出配对双方
        let queueEntry = MatchQueueEntry {
            brief: playerBrief,
            game_node_id: centerJoinGomokuMatchAsk.game_node_id,
        };
        matchState.queued_player_ids.insert(playerId);
        matchState.queue.push_back(queueEntry);

        if matchState.queue.len() >= 2 {
            let firstEntry = matchState.queue.pop_front().unwrap();
            let secondEntry = matchState.queue.pop_front().unwrap();
            matchState
                .queued_player_ids
                .remove(&firstEntry.brief.player_id);
            matchState
                .queued_player_ids
                .remove(&secondEntry.brief.player_id);

            // 3. 轮询选取 Room 节点并申请全局唯一房间 ID（失败则将首位玩家放回队列）
            let Some(roomNodeInfo) =
                NacosServiceDiscovery::global().choose_round_robin(NodeKind::Room)
            else {
                warn!("无可用 Room 节点，匹配回退重新入队");
                matchState
                    .queued_player_ids
                    .insert(firstEntry.brief.player_id);
                matchState.queue.push_front(firstEntry);
                return Ok(CenterJoinGomokuMatchAnswer {
                    code: ErrorCode::ErrServerBusy as i32,
                    queue_size: matchState.queue.len() as i32,
                });
            };

            let roomId = match self.id_service.new_gomoku_room_id().await {
                Ok(allocatedRoomId) => allocatedRoomId,
                Err(allocateError) => {
                    warn!("分配五子棋房间 ID 失败: {:?}", allocateError);
                    matchState
                        .queued_player_ids
                        .insert(firstEntry.brief.player_id);
                    matchState.queue.push_front(firstEntry);
                    return Ok(CenterJoinGomokuMatchAnswer {
                        code: ErrorCode::ErrServerBusy as i32,
                        queue_size: matchState.queue.len() as i32,
                    });
                }
            };

            // 4. 随机分配黑白执子并调用 Room 节点建房（失败则回退队列）
            let firstIsBlack = rand::thread_rng().gen_bool(0.5);
            let (blackEntry, whiteEntry) = if firstIsBlack {
                (firstEntry, secondEntry)
            } else {
                (secondEntry, firstEntry)
            };

            let roomCreateAsk = GomokuRoomCreateAsk {
                room_id: roomId,
                players: vec![
                    GomokuRoomPlayerInit {
                        brief: Some(blackEntry.brief.clone()),
                        game_node_id: blackEntry.game_node_id,
                        color: 1,
                    },
                    GomokuRoomPlayerInit {
                        brief: Some(whiteEntry.brief.clone()),
                        game_node_id: whiteEntry.game_node_id,
                        color: 2,
                    },
                ],
            };

            let roomNodeId = roomNodeInfo.node_id.id();
            let roomCreateAnswer =
                Cluster::call_gomoku_room(roomNodeId, |mut roomClient| async move {
                    roomClient
                        .create_gomoku_room(Cluster::request(roomCreateAsk))
                        .await
                })
                .await;

            if !roomCreateAnswer
                .as_ref()
                .map(|answer| answer.ok)
                .unwrap_or(false)
            {
                warn!(
                    "调用 room{} 创建五子棋房间 {} 失败，将首位玩家放回队列",
                    roomNodeId, roomId
                );
                let restoredFirstEntry = if firstIsBlack { blackEntry } else { whiteEntry };
                matchState
                    .queued_player_ids
                    .insert(restoredFirstEntry.brief.player_id);
                matchState.queue.push_front(restoredFirstEntry);
                return Ok(CenterJoinGomokuMatchAnswer {
                    code: ErrorCode::ErrServerBusy as i32,
                    queue_size: matchState.queue.len() as i32,
                });
            }

            // 5. 登记房间路由并异步通知双方所属 Game 节点匹配成功
            self.gomoku_room_mgr_service
                .call_gomoku_room_mgr_actor_register(
                    roomId,
                    roomNodeId,
                    vec![blackEntry.brief.player_id, whiteEntry.brief.player_id],
                )
                .await;

            info!(
                "五子棋匹配成功: roomId={}, roomNode=room{}, black={}({}), white={}({})",
                roomId,
                roomNodeId,
                blackEntry.brief.player_id,
                blackEntry.brief.nickname,
                whiteEntry.brief.player_id,
                whiteEntry.brief.nickname
            );

            let blackNotifyAsk = GameGomokuMatchSuccessAsk {
                player_id: blackEntry.brief.player_id,
                room_id: roomId,
                room_node_id: roomNodeId,
                opponent_id: whiteEntry.brief.player_id,
                opponent_name: whiteEntry.brief.nickname.clone(),
                my_color: 1,
            };
            Cluster::post_game(blackEntry.game_node_id, move |mut gameClient| async move {
                gameClient
                    .notify_gomoku_match_success(Cluster::request(blackNotifyAsk))
                    .await
            });

            let whiteNotifyAsk = GameGomokuMatchSuccessAsk {
                player_id: whiteEntry.brief.player_id,
                room_id: roomId,
                room_node_id: roomNodeId,
                opponent_id: blackEntry.brief.player_id,
                opponent_name: blackEntry.brief.nickname.clone(),
                my_color: 2,
            };
            Cluster::post_game(whiteEntry.game_node_id, move |mut gameClient| async move {
                gameClient
                    .notify_gomoku_match_success(Cluster::request(whiteNotifyAsk))
                    .await
            });
        }

        Ok(CenterJoinGomokuMatchAnswer {
            code: ErrorCode::ErrOk as i32,
            queue_size: matchState.queue.len() as i32,
        })
    }

    /// 处理玩家取消五子棋匹配，从等待队列中移除指定玩家
    pub async fn handle_cancel(
        &self,
        gomokuMatchActor: &mut GomokuMatchActor,
        centerCancelGomokuMatchAsk: CenterCancelGomokuMatchAsk,
    ) -> Result<CenterCancelGomokuMatchAnswer, String> {
        // 1. 从排队集合与队列中移除目标玩家
        let matchState = gomokuMatchActor.state_or_insert_with(Default::default);
        let removed = matchState
            .queued_player_ids
            .remove(&centerCancelGomokuMatchAsk.player_id);
        // 2. 根据移除结果返回取消成功或未在队列错误码
        if removed {
            matchState
                .queue
                .retain(|queueEntry| queueEntry.brief.player_id != centerCancelGomokuMatchAsk.player_id);
            Ok(CenterCancelGomokuMatchAnswer {
                code: ErrorCode::ErrOk as i32,
                removed: true,
            })
        } else {
            Ok(CenterCancelGomokuMatchAnswer {
                code: ErrorCode::MatchNotInQueue as i32,
                removed: false,
            })
        }
    }
}
