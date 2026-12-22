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
    pub async fn handle_join(
        &self,
        ctx: &mut GomokuMatchActor,
        ask: CenterJoinGomokuMatchAsk,
    ) -> Result<CenterJoinGomokuMatchAnswer, String> {
        let state = ctx.state_or_insert_with(Default::default);
        let Some(brief) = ask.brief else {
            return Ok(CenterJoinGomokuMatchAnswer {
                code: ErrorCode::ErrInvalidParam as i32,
                queue_size: state.queue.len() as i32,
            });
        };
        let pid = brief.player_id;
        if state.queued_player_ids.contains(&pid) {
            return Ok(CenterJoinGomokuMatchAnswer {
                code: ErrorCode::MatchAlreadyInQueue as i32,
                queue_size: state.queue.len() as i32,
            });
        }

        if let Some(route) = self.gomoku_room_mgr_service.query_player_room(pid).await {
            if route.in_room {
                return Ok(CenterJoinGomokuMatchAnswer {
                    code: ErrorCode::MatchAlreadyInRoom as i32,
                    queue_size: state.queue.len() as i32,
                });
            }
        }

        let entry = MatchQueueEntry {
            brief,
            game_node_id: ask.game_node_id,
        };
        state.queued_player_ids.insert(pid);
        state.queue.push_back(entry);

        if state.queue.len() >= 2 {
            let p1 = state.queue.pop_front().unwrap();
            let p2 = state.queue.pop_front().unwrap();
            state.queued_player_ids.remove(&p1.brief.player_id);
            state.queued_player_ids.remove(&p2.brief.player_id);

            let Some(room_node) =
                NacosServiceDiscovery::global().choose_round_robin(NodeKind::Room)
            else {
                warn!("无可用 Room 节点，匹配回退重新入队");
                state.queued_player_ids.insert(p1.brief.player_id);
                state.queue.push_front(p1);
                return Ok(CenterJoinGomokuMatchAnswer {
                    code: ErrorCode::ErrServerBusy as i32,
                    queue_size: state.queue.len() as i32,
                });
            };

            let room_id = match self.id_service.new_gomoku_room_id().await {
                Ok(id) => id,
                Err(err) => {
                    warn!("分配五子棋房间 ID 失败: {:?}", err);
                    state.queued_player_ids.insert(p1.brief.player_id);
                    state.queue.push_front(p1);
                    return Ok(CenterJoinGomokuMatchAnswer {
                        code: ErrorCode::ErrServerBusy as i32,
                        queue_size: state.queue.len() as i32,
                    });
                }
            };

            let p1_is_black = rand::thread_rng().gen_bool(0.5);
            let (black, white) = if p1_is_black { (p1, p2) } else { (p2, p1) };

            let create_ask = GomokuRoomCreateAsk {
                room_id,
                players: vec![
                    GomokuRoomPlayerInit {
                        brief: Some(black.brief.clone()),
                        game_node_id: black.game_node_id,
                        color: 1,
                    },
                    GomokuRoomPlayerInit {
                        brief: Some(white.brief.clone()),
                        game_node_id: white.game_node_id,
                        color: 2,
                    },
                ],
            };

            let room_node_id = room_node.node_id.id();
            let create_ans = Cluster::call_gomoku_room(room_node_id, |mut c| async move {
                c.create_gomoku_room(Cluster::request(create_ask)).await
            })
            .await;

            if !create_ans.as_ref().map(|a| a.ok).unwrap_or(false) {
                warn!(
                    "调用 room{} 创建五子棋房间 {} 失败，将首位玩家放回队列",
                    room_node_id, room_id
                );
                let first_back = if p1_is_black { black } else { white };
                state.queued_player_ids.insert(first_back.brief.player_id);
                state.queue.push_front(first_back);
                return Ok(CenterJoinGomokuMatchAnswer {
                    code: ErrorCode::ErrServerBusy as i32,
                    queue_size: state.queue.len() as i32,
                });
            }

            self.gomoku_room_mgr_service
                .register_room(
                    room_id,
                    room_node_id,
                    vec![black.brief.player_id, white.brief.player_id],
                )
                .await;

            info!(
                "五子棋匹配成功: roomId={}, roomNode=room{}, black={}({}), white={}({})",
                room_id,
                room_node_id,
                black.brief.player_id,
                black.brief.nickname,
                white.brief.player_id,
                white.brief.nickname
            );

            let black_notify = GameGomokuMatchSuccessAsk {
                player_id: black.brief.player_id,
                room_id,
                room_node_id,
                opponent_id: white.brief.player_id,
                opponent_name: white.brief.nickname.clone(),
                my_color: 1,
            };
            Cluster::post_game(black.game_node_id, move |mut c| async move {
                c.notify_gomoku_match_success(Cluster::request(black_notify))
                    .await
            });

            let white_notify = GameGomokuMatchSuccessAsk {
                player_id: white.brief.player_id,
                room_id,
                room_node_id,
                opponent_id: black.brief.player_id,
                opponent_name: black.brief.nickname.clone(),
                my_color: 2,
            };
            Cluster::post_game(white.game_node_id, move |mut c| async move {
                c.notify_gomoku_match_success(Cluster::request(white_notify))
                    .await
            });
        }

        Ok(CenterJoinGomokuMatchAnswer {
            code: ErrorCode::ErrOk as i32,
            queue_size: state.queue.len() as i32,
        })
    }

    pub async fn handle_cancel(
        &self,
        ctx: &mut GomokuMatchActor,
        ask: CenterCancelGomokuMatchAsk,
    ) -> Result<CenterCancelGomokuMatchAnswer, String> {
        let state = ctx.state_or_insert_with(Default::default);
        let removed = state.queued_player_ids.remove(&ask.player_id);
        if removed {
            state
                .queue
                .retain(|entry| entry.brief.player_id != ask.player_id);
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
