use crate::modules::gomoku::actor::{GomokuRoomActor, GomokuRoomActorState, RoomSeat};
use crate::modules::gomoku::manager::GomokuRoomProtoManager;
use crate::modules::gomoku::model::GomokuBoard;
use bson::DateTime as BsonDateTime;
use common::db::model::GomokuReplayActionDoc;
use common::db::DbGomokuReplay;
use common::di::{Inject, Injectable};
use common::modules::id::IdService;
use common::modules::rank::{RankConfigModule, RankPlayerMeta, RankRedisManager};
use common::modules::room::RoomConfigModule;
use common::mongo::Db;
use common::proto::proto::{
    ChatChannel, ChatHistoryResp, ChatMessage, ChatSendResp, ErrorCode, GomokuDrawOfferResp,
    GomokuDrawRespondResp, GomokuGameOverReason, GomokuMoveRecord, GomokuMoveResp,
    GomokuPieceColor, GomokuReplayActionKind, GomokuResignResp, GomokuSettleDetail, RankType,
};
use common::proto::rpc::{
    ActorAnswer, CenterGomokuRoomFinishedAsk, GameGomokuSettleAsk, GamePushPlayerAsk,
    GomokuRoomChatHistoryAnswer, GomokuRoomChatHistoryAsk, GomokuRoomChatSendAnswer,
    GomokuRoomChatSendAsk, GomokuRoomCreateAnswer, GomokuRoomCreateAsk,
    GomokuRoomDrawOfferAnswer, GomokuRoomDrawOfferAsk, GomokuRoomDrawRespondAnswer,
    GomokuRoomDrawRespondAsk, GomokuRoomMoveAnswer, GomokuRoomMoveAsk,
    GomokuRoomPlayerOfflineAnswer, GomokuRoomPlayerOfflineAsk, GomokuRoomPlayerReconnectAnswer,
    GomokuRoomPlayerReconnectAsk, GomokuRoomResignAnswer, GomokuRoomResignAsk,
    GomokuRoomShutdownAsk,
};
use common::proto::ClientMessage;
use common::rpc::Cluster;
use common::time::GameClock;
use std::collections::VecDeque;
use tracing::{error, info, warn};

/// 五子棋纯内存房间业务管理器（通过 #[inject] 自动注入配置、发号器与排行榜管理器）
#[derive(Default, Injectable)]
pub struct GomokuRoomManager {
    // 房间协议组装管理器：统一构建房间快照、落子、状态、求和、房聊与终局结算推送协议
    #[inject]
    room_proto_manager: Inject<GomokuRoomProtoManager>,
    // 房间配置模块：读取棋盘尺寸、胜负/和棋豆子积分奖励、房聊上限与 72h 棋谱留存时长
    #[inject]
    room_config: Inject<RoomConfigModule>,
    // 分布式发号器服务：生成全局唯一 replayId 与房间聊天消息 msgUid
    #[inject]
    id_service: Inject<IdService>,
    // 排行榜配置模块：离线结算兜底直写时获取积分榜与豆子榜 Redis Key
    #[inject]
    rank_config: Inject<RankConfigModule>,
    // 排行榜 Redis 管理器：离线结算兜底直写后同步更新玩家元数据与榜单分数
    #[inject]
    rank_redis_manager: Inject<RankRedisManager>,
}

impl GomokuRoomManager {
    fn post_to_seat<M: ClientMessage>(roomSeat: &RoomSeat, message: &M) {
        // 1. 跳过已离线座位，将强类型协议序列化后异步推送至玩家所属 Game 节点
        if !roomSeat.online {
            return;
        }
        let bodyBytes = message.encode_to_vec();
        let playerId = roomSeat.brief.player_id;
        let gameNodeId = roomSeat.game_node_id;
        Cluster::post_game(gameNodeId, move |mut gameClient| async move {
            gameClient
                .push_to_player(Cluster::request(GamePushPlayerAsk {
                    player_id: playerId,
                    msg_id: M::MSG_ID as i32,
                    body: bodyBytes,
                }))
                .await
        });
    }

    fn broadcast<M: ClientMessage>(roomState: &GomokuRoomActorState, message: &M) {
        for roomSeat in &roomState.seats {
            Self::post_to_seat(roomSeat, message);
        }
    }

    /// 初始化纯内存五子棋房间状态、分配棋谱回放 ID 并向双方推送初始棋盘快照
    pub async fn handle_create(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomCreateAsk: GomokuRoomCreateAsk,
    ) -> Result<GomokuRoomCreateAnswer, String> {
        // 1. 校验建房人数并申请全局唯一五子棋回放 ID
        if gomokuRoomCreateAsk.players.len() != 2 {
            gomokuRoomActor.close();
            return Ok(GomokuRoomCreateAnswer {
                ok: false,
                message: "五子棋房间必须恰好有 2 名玩家".to_string(),
            });
        }

        let roomConfig = self.room_config.get();
        let replayId = match self.id_service.new_gomoku_replay_id().await {
            Ok(allocatedReplayId) => allocatedReplayId,
            Err(allocateError) => {
                gomokuRoomActor.close();
                return Ok(GomokuRoomCreateAnswer {
                    ok: false,
                    message: format!("分配五子棋回放 ID 失败: {allocateError}"),
                });
            }
        };

        // 2. 初始化黑白双席位与纯内存棋盘状态
        let mut roomSeats = Vec::with_capacity(2);
        for playerInit in gomokuRoomCreateAsk.players {
            let Some(playerBrief) = playerInit.brief else {
                gomokuRoomActor.close();
                return Ok(GomokuRoomCreateAnswer {
                    ok: false,
                    message: "玩家信息缺失".to_string(),
                });
            };
            let pieceColor = GomokuPieceColor::try_from(playerInit.color)
                .unwrap_or(GomokuPieceColor::GomokuPieceBlack);
            roomSeats.push(RoomSeat {
                brief: playerBrief,
                game_node_id: playerInit.game_node_id,
                color: pieceColor,
                online: true,
            });
        }
        roomSeats.sort_by_key(|roomSeat| roomSeat.color as i32);

        let roomState = GomokuRoomActorState {
            room_id: gomokuRoomCreateAsk.room_id,
            replay_id: replayId,
            board: GomokuBoard::new(roomConfig.board_size),
            seats: roomSeats,
            current_turn: GomokuPieceColor::GomokuPieceBlack,
            last_move: None,
            finished: false,
            pending_draw_offer_by: 0,
            recent_chats: VecDeque::new(),
            replay_actions: Vec::new(),
        };

        // 3. 向双方广播初始房间快照并写入 GomokuRoomActor 状态
        let roomSnapshotPush = self.room_proto_manager.build_room_snapshot_push(&roomState);
        Self::broadcast(&roomState, &roomSnapshotPush);
        info!(
            "创建纯内存五子棋房间成功: roomId={}, replayId={}, boardSize={}",
            roomState.room_id, roomState.replay_id, roomConfig.board_size
        );
        gomokuRoomActor.set_state(roomState);
        Ok(GomokuRoomCreateAnswer {
            ok: true,
            message: "OK".to_string(),
        })
    }

    /// 处理玩家断线重连，更新所在 Game 节点路由并补发房间快照与对手在线状态
    pub async fn handle_reconnect(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomPlayerReconnectAsk: GomokuRoomPlayerReconnectAsk,
    ) -> Result<GomokuRoomPlayerReconnectAnswer, String> {
        // 1. 校验房间活跃状态及玩家座位归属
        let Some(roomState) = gomokuRoomActor.state_mut() else {
            return Ok(GomokuRoomPlayerReconnectAnswer {
                ok: false,
                code: ErrorCode::GomokuRoomNotFound as i32,
            });
        };
        if roomState.finished {
            return Ok(GomokuRoomPlayerReconnectAnswer {
                ok: false,
                code: ErrorCode::GomokuRoomNotFound as i32,
            });
        }
        let Some(roomSeat) = roomState.find_seat_mut(gomokuRoomPlayerReconnectAsk.player_id) else {
            return Ok(GomokuRoomPlayerReconnectAnswer {
                ok: false,
                code: ErrorCode::GomokuRoomNotFound as i32,
            });
        };

        // 2. 更新重连玩家的 Game 节点路由与在线状态，补发房间全量快照
        roomSeat.game_node_id = gomokuRoomPlayerReconnectAsk.new_game_node_id;
        roomSeat.online = true;
        if let Some(latestBrief) = gomokuRoomPlayerReconnectAsk.latest_brief {
            roomSeat.brief = latestBrief;
        }
        let reconnectedSeat = roomSeat.clone();
        let roomSnapshotPush = self.room_proto_manager.build_room_snapshot_push(roomState);
        Self::post_to_seat(&reconnectedSeat, &roomSnapshotPush);

        // 3. 向对手推送重连上线状态变更通知
        if let Some(opponentSeat) = roomState.find_opponent(gomokuRoomPlayerReconnectAsk.player_id) {
            let playerStatusPush = self.room_proto_manager.build_player_status_push(
                roomState.room_id,
                gomokuRoomPlayerReconnectAsk.player_id,
                true,
            );
            Self::post_to_seat(opponentSeat, &playerStatusPush);
        }

        info!(
            "玩家断线重连恢复五子棋房间: roomId={}, playerId={}, newGameNode=game{}",
            roomState.room_id,
            gomokuRoomPlayerReconnectAsk.player_id,
            gomokuRoomPlayerReconnectAsk.new_game_node_id
        );
        Ok(GomokuRoomPlayerReconnectAnswer {
            ok: true,
            code: ErrorCode::ErrOk as i32,
        })
    }

    /// 处理玩家离线，标记座位离线状态并通知对手
    pub async fn handle_offline(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomPlayerOfflineAsk: GomokuRoomPlayerOfflineAsk,
    ) -> Result<GomokuRoomPlayerOfflineAnswer, String> {
        // 1. 查找目标座位并将其在线标记置为离线
        let Some(roomState) = gomokuRoomActor.state_mut() else {
            return Ok(GomokuRoomPlayerOfflineAnswer {
                ok: false,
                code: ErrorCode::GomokuRoomNotFound as i32,
            });
        };
        let wasOnline = if let Some(roomSeat) =
            roomState.find_seat_mut(gomokuRoomPlayerOfflineAsk.player_id)
        {
            let previousOnline = roomSeat.online;
            roomSeat.online = false;
            previousOnline
        } else {
            return Ok(GomokuRoomPlayerOfflineAnswer {
                ok: false,
                code: ErrorCode::GomokuRoomNotFound as i32,
            });
        };

        // 2. 若状态由在线变为离线，向对手推送离线状态变更通知
        if wasOnline {
            if let Some(opponentSeat) =
                roomState.find_opponent(gomokuRoomPlayerOfflineAsk.player_id)
            {
                let playerStatusPush = self.room_proto_manager.build_player_status_push(
                    roomState.room_id,
                    gomokuRoomPlayerOfflineAsk.player_id,
                    false,
                );
                Self::post_to_seat(opponentSeat, &playerStatusPush);
            }
        }

        Ok(GomokuRoomPlayerOfflineAnswer {
            ok: true,
            code: ErrorCode::ErrOk as i32,
        })
    }

    /// 处理玩家落子请求，校验轮次与坐标后广播落子并判定五连胜负或满盘和棋
    pub async fn handle_move(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomMoveAsk: GomokuRoomMoveAsk,
    ) -> Result<GomokuRoomMoveAnswer, String> {
        // 1. 校验房间未终局、轮次归属、坐标边界及落子点空位
        let Some(roomState) = gomokuRoomActor.state_mut() else {
            return Ok(GomokuRoomMoveAnswer {
                response: Some(GomokuMoveResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        };
        if roomState.finished {
            return Ok(GomokuRoomMoveAnswer {
                response: Some(GomokuMoveResp {
                    code: ErrorCode::GomokuAlreadyFinished as i32,
                }),
            });
        }
        let Some(moveRequest) = gomokuRoomMoveAsk.request else {
            return Ok(GomokuRoomMoveAnswer {
                response: Some(GomokuMoveResp {
                    code: ErrorCode::ErrInvalidParam as i32,
                }),
            });
        };
        let Some(roomSeat) = roomState.find_seat(gomokuRoomMoveAsk.player_id).cloned() else {
            return Ok(GomokuRoomMoveAnswer {
                response: Some(GomokuMoveResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        };
        if roomState.current_turn != roomSeat.color {
            return Ok(GomokuRoomMoveAnswer {
                response: Some(GomokuMoveResp {
                    code: ErrorCode::GomokuNotYourTurn as i32,
                }),
            });
        }
        if !roomState.board.in_bounds(moveRequest.x, moveRequest.y) {
            return Ok(GomokuRoomMoveAnswer {
                response: Some(GomokuMoveResp {
                    code: ErrorCode::GomokuOutOfBounds as i32,
                }),
            });
        }
        if roomState.board.get(moveRequest.x, moveRequest.y)
            != GomokuPieceColor::GomokuPieceNone as i32
        {
            return Ok(GomokuRoomMoveAnswer {
                response: Some(GomokuMoveResp {
                    code: ErrorCode::GomokuCellOccupied as i32,
                }),
            });
        }

        // 2. 执行落子、清空待回应求和状态并记录回放着法
        let stepNumber = roomState
            .board
            .place(moveRequest.x, moveRequest.y, roomSeat.color);
        let nowMillis = GameClock::global().now_millis();
        let moveRecord = GomokuMoveRecord {
            step: stepNumber,
            x: moveRequest.x,
            y: moveRequest.y,
            color: roomSeat.color as i32,
            player_id: gomokuRoomMoveAsk.player_id,
            timestamp: nowMillis,
        };
        roomState.last_move = Some(moveRecord.clone());
        roomState.pending_draw_offer_by = 0;
        roomState.replay_actions.push(GomokuReplayActionDoc {
            kind: GomokuReplayActionKind::GomokuReplayMove as i32,
            color: roomSeat.color as i32,
            x: moveRequest.x,
            y: moveRequest.y,
        });

        // 3. 判定五连胜负或满盘和棋，更新下一手轮次并向双方广播落子
        let hasWon = roomState
            .board
            .check_five_in_row(moveRequest.x, moveRequest.y, roomSeat.color);
        let isBoardFull = !hasWon && roomState.board.is_full();
        let nextTurnColor = if hasWon || isBoardFull {
            GomokuPieceColor::GomokuPieceNone
        } else if roomSeat.color == GomokuPieceColor::GomokuPieceBlack {
            GomokuPieceColor::GomokuPieceWhite
        } else {
            GomokuPieceColor::GomokuPieceBlack
        };
        roomState.current_turn = nextTurnColor;

        let movePush =
            self.room_proto_manager
                .build_move_push(roomState.room_id, moveRecord, nextTurnColor);
        Self::broadcast(roomState, &movePush);

        // 4. 若触发终局条件则立即进入终局归档与结算流程
        if hasWon {
            self.finish_game(
                gomokuRoomActor,
                roomSeat.color,
                gomokuRoomMoveAsk.player_id,
                GomokuGameOverReason::GomokuGameOverFiveInRow,
            )
            .await;
        } else if isBoardFull {
            self.finish_game(
                gomokuRoomActor,
                GomokuPieceColor::GomokuPieceNone,
                0,
                GomokuGameOverReason::GomokuGameOverBoardFull,
            )
            .await;
        }

        Ok(GomokuRoomMoveAnswer {
            response: Some(GomokuMoveResp {
                code: ErrorCode::ErrOk as i32,
            }),
        })
    }

    /// 处理玩家认输请求，记录回放动作并触发对手获胜终局结算
    pub async fn handle_resign(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomResignAsk: GomokuRoomResignAsk,
    ) -> Result<GomokuRoomResignAnswer, String> {
        // 1. 校验房间未终局并定位认输方与对手座位
        let Some(roomState) = gomokuRoomActor.state_mut() else {
            return Ok(GomokuRoomResignAnswer {
                response: Some(GomokuResignResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        };
        if roomState.finished {
            return Ok(GomokuRoomResignAnswer {
                response: Some(GomokuResignResp {
                    code: ErrorCode::GomokuAlreadyFinished as i32,
                }),
            });
        }
        let Some(roomSeat) = roomState.find_seat(gomokuRoomResignAsk.player_id).cloned() else {
            return Ok(GomokuRoomResignAnswer {
                response: Some(GomokuResignResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        };
        let Some(opponentSeat) = roomState
            .find_opponent(gomokuRoomResignAsk.player_id)
            .cloned()
        else {
            return Ok(GomokuRoomResignAnswer {
                response: Some(GomokuResignResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        };

        // 2. 记录认输回放动作并触发对手获胜的终局结算流程
        roomState.replay_actions.push(GomokuReplayActionDoc {
            kind: GomokuReplayActionKind::GomokuReplayResign as i32,
            color: roomSeat.color as i32,
            x: 0,
            y: 0,
        });

        self.finish_game(
            gomokuRoomActor,
            opponentSeat.color,
            opponentSeat.brief.player_id,
            GomokuGameOverReason::GomokuGameOverResign,
        )
        .await;

        Ok(GomokuRoomResignAnswer {
            response: Some(GomokuResignResp {
                code: ErrorCode::ErrOk as i32,
            }),
        })
    }

    /// 处理玩家发起求和请求，记录待回应求和状态并推送通知对手
    pub async fn handle_draw_offer(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomDrawOfferAsk: GomokuRoomDrawOfferAsk,
    ) -> Result<GomokuRoomDrawOfferAnswer, String> {
        // 1. 校验房间未终局、无待处理求和且双方座位有效
        let Some(roomState) = gomokuRoomActor.state_mut() else {
            return Ok(GomokuRoomDrawOfferAnswer {
                response: Some(GomokuDrawOfferResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        };
        if roomState.finished {
            return Ok(GomokuRoomDrawOfferAnswer {
                response: Some(GomokuDrawOfferResp {
                    code: ErrorCode::GomokuAlreadyFinished as i32,
                }),
            });
        }
        if roomState.pending_draw_offer_by != 0 {
            return Ok(GomokuRoomDrawOfferAnswer {
                response: Some(GomokuDrawOfferResp {
                    code: ErrorCode::GomokuDrawAlreadyPending as i32,
                }),
            });
        }
        let Some(roomSeat) = roomState
            .find_seat(gomokuRoomDrawOfferAsk.player_id)
            .cloned()
        else {
            return Ok(GomokuRoomDrawOfferAnswer {
                response: Some(GomokuDrawOfferResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        };
        let Some(opponentSeat) = roomState
            .find_opponent(gomokuRoomDrawOfferAsk.player_id)
            .cloned()
        else {
            return Ok(GomokuRoomDrawOfferAnswer {
                response: Some(GomokuDrawOfferResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        };

        // 2. 标记待回应求和发起人、记录回放动作并通知对手
        roomState.pending_draw_offer_by = gomokuRoomDrawOfferAsk.player_id;
        roomState.replay_actions.push(GomokuReplayActionDoc {
            kind: GomokuReplayActionKind::GomokuReplayOfferDraw as i32,
            color: roomSeat.color as i32,
            x: 0,
            y: 0,
        });

        let drawOfferPush = self.room_proto_manager.build_draw_offer_push(
            roomState.room_id,
            gomokuRoomDrawOfferAsk.player_id,
            roomSeat.brief.nickname,
        );
        Self::post_to_seat(&opponentSeat, &drawOfferPush);

        Ok(GomokuRoomDrawOfferAnswer {
            response: Some(GomokuDrawOfferResp {
                code: ErrorCode::ErrOk as i32,
            }),
        })
    }

    /// 处理玩家回应求和请求，广播回应结果并在同意时触发和棋终局结算
    pub async fn handle_draw_respond(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomDrawRespondAsk: GomokuRoomDrawRespondAsk,
    ) -> Result<GomokuRoomDrawRespondAnswer, String> {
        // 1. 校验房间未终局、存在对方发起的待回应求和及响应方座位有效
        let Some(roomState) = gomokuRoomActor.state_mut() else {
            return Ok(GomokuRoomDrawRespondAnswer {
                response: Some(GomokuDrawRespondResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        };
        if roomState.finished {
            return Ok(GomokuRoomDrawRespondAnswer {
                response: Some(GomokuDrawRespondResp {
                    code: ErrorCode::GomokuAlreadyFinished as i32,
                }),
            });
        }
        let Some(drawRespondRequest) = gomokuRoomDrawRespondAsk.request else {
            return Ok(GomokuRoomDrawRespondAnswer {
                response: Some(GomokuDrawRespondResp {
                    code: ErrorCode::ErrInvalidParam as i32,
                }),
            });
        };
        if roomState.pending_draw_offer_by == 0
            || roomState.pending_draw_offer_by == gomokuRoomDrawRespondAsk.player_id
        {
            return Ok(GomokuRoomDrawRespondAnswer {
                response: Some(GomokuDrawRespondResp {
                    code: ErrorCode::GomokuDrawNoPending as i32,
                }),
            });
        }
        let Some(roomSeat) = roomState
            .find_seat(gomokuRoomDrawRespondAsk.player_id)
            .cloned()
        else {
            return Ok(GomokuRoomDrawRespondAnswer {
                response: Some(GomokuDrawRespondResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        };

        // 2. 清空待回应标记、记录同意/拒绝回放动作并向双方广播回应结果
        roomState.pending_draw_offer_by = 0;
        let replayActionKind = if drawRespondRequest.accept {
            GomokuReplayActionKind::GomokuReplayAcceptDraw
        } else {
            GomokuReplayActionKind::GomokuReplayRejectDraw
        };
        roomState.replay_actions.push(GomokuReplayActionDoc {
            kind: replayActionKind as i32,
            color: roomSeat.color as i32,
            x: 0,
            y: 0,
        });

        let drawResultPush = self.room_proto_manager.build_draw_result_push(
            roomState.room_id,
            drawRespondRequest.accept,
            gomokuRoomDrawRespondAsk.player_id,
        );
        Self::broadcast(roomState, &drawResultPush);

        // 3. 若对手同意求和则触发和棋终局结算
        if drawRespondRequest.accept {
            self.finish_game(
                gomokuRoomActor,
                GomokuPieceColor::GomokuPieceNone,
                0,
                GomokuGameOverReason::GomokuGameOverDrawAgree,
            )
            .await;
        }

        Ok(GomokuRoomDrawRespondAnswer {
            response: Some(GomokuDrawRespondResp {
                code: ErrorCode::ErrOk as i32,
            }),
        })
    }

    /// 查询并返回当前五子棋房间内存缓存的近期聊天记录
    pub async fn handle_chat_history(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomChatHistoryAsk: GomokuRoomChatHistoryAsk,
    ) -> Result<GomokuRoomChatHistoryAnswer, String> {
        // 1. 校验房间存在及请求玩家在席位内
        let Some(roomState) = gomokuRoomActor.state() else {
            return Ok(GomokuRoomChatHistoryAnswer {
                response: Some(ChatHistoryResp {
                    code: ErrorCode::ChatNotInRoom as i32,
                    channel: ChatChannel::ChatRoom as i32,
                    target_id: gomokuRoomChatHistoryAsk.room_id,
                    messages: Vec::new(),
                }),
            });
        };
        if roomState
            .find_seat(gomokuRoomChatHistoryAsk.player_id)
            .is_none()
        {
            return Ok(GomokuRoomChatHistoryAnswer {
                response: Some(ChatHistoryResp {
                    code: ErrorCode::ChatNotInRoom as i32,
                    channel: ChatChannel::ChatRoom as i32,
                    target_id: gomokuRoomChatHistoryAsk.room_id,
                    messages: Vec::new(),
                }),
            });
        }
        // 2. 返回房间内存队列中缓存的近期聊天记录
        Ok(GomokuRoomChatHistoryAnswer {
            response: Some(ChatHistoryResp {
                code: ErrorCode::ErrOk as i32,
                channel: ChatChannel::ChatRoom as i32,
                target_id: roomState.room_id,
                messages: roomState.recent_chats.iter().cloned().collect(),
            }),
        })
    }

    /// 校验并广播房间内聊天消息，同时写入房间内存历史队列
    pub async fn handle_chat_send(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomChatSendAsk: GomokuRoomChatSendAsk,
    ) -> Result<GomokuRoomChatSendAnswer, String> {
        // 1. 校验房间存在、玩家在席位内及聊天内容非空且未超长
        let Some(roomState) = gomokuRoomActor.state_mut() else {
            return Ok(GomokuRoomChatSendAnswer {
                response: Some(ChatSendResp {
                    code: ErrorCode::ChatNotInRoom as i32,
                }),
            });
        };
        let Some(chatSendRequest) = gomokuRoomChatSendAsk.request else {
            return Ok(GomokuRoomChatSendAnswer {
                response: Some(ChatSendResp {
                    code: ErrorCode::ErrInvalidParam as i32,
                }),
            });
        };
        let Some(roomSeat) = roomState
            .find_seat(gomokuRoomChatSendAsk.player_id)
            .cloned()
        else {
            return Ok(GomokuRoomChatSendAnswer {
                response: Some(ChatSendResp {
                    code: ErrorCode::ChatNotInRoom as i32,
                }),
            });
        };

        let roomConfig = self.room_config.get();
        let trimmedContent = chatSendRequest.content.trim();
        if trimmedContent.is_empty() {
            return Ok(GomokuRoomChatSendAnswer {
                response: Some(ChatSendResp {
                    code: ErrorCode::ChatEmptyContent as i32,
                }),
            });
        }
        if trimmedContent.chars().count() > roomConfig.chat_max_content_len {
            return Ok(GomokuRoomChatSendAnswer {
                response: Some(ChatSendResp {
                    code: ErrorCode::ChatTooLong as i32,
                }),
            });
        }

        // 2. 分配聊天消息唯一 ID、写入有界历史队列并广播给房间双方
        let chatMessage = ChatMessage {
            msg_uid: self.id_service.new_chat_id(),
            channel: ChatChannel::ChatRoom as i32,
            sender_id: gomokuRoomChatSendAsk.player_id,
            sender_name: roomSeat.brief.nickname,
            target_id: roomState.room_id,
            content: trimmedContent.to_string(),
            timestamp: GameClock::global().now_millis(),
        };

        roomState.recent_chats.push_back(chatMessage.clone());
        while roomState.recent_chats.len() > roomConfig.chat_history_limit {
            roomState.recent_chats.pop_front();
        }

        let chatMessagePush = self
            .room_proto_manager
            .build_chat_message_push(chatMessage);
        Self::broadcast(roomState, &chatMessagePush);

        Ok(GomokuRoomChatSendAnswer {
            response: Some(ChatSendResp {
                code: ErrorCode::ErrOk as i32,
            }),
        })
    }

    /// 响应 Room 节点停服信号，记录日志并关闭当前纯内存五子棋房间 Actor
    pub async fn handle_shutdown(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomShutdownAsk: GomokuRoomShutdownAsk,
    ) -> Result<ActorAnswer, String> {
        // 1. 记录停服销毁日志并立即关闭当前纯内存房间 Actor
        if let Some(roomState) = gomokuRoomActor.state() {
            info!(
                "Room 停服销毁纯内存房间: roomId={}, reason={}",
                roomState.room_id, gomokuRoomShutdownAsk.reason
            );
        }
        gomokuRoomActor.close();
        Ok(ActorAnswer { ok: true })
    }

    async fn finish_game(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        winnerColor: GomokuPieceColor,
        winnerPlayerId: i64,
        gameOverReason: GomokuGameOverReason,
    ) {
        // 1. 置终局标记、提取不可变终局快照并立即关闭房间 Actor（避免回调形成重入死锁）
        let Some(roomState) = gomokuRoomActor.state_mut() else {
            return;
        };
        if roomState.finished {
            return;
        }
        roomState.finished = true;
        roomState.pending_draw_offer_by = 0;

        let roomId = roomState.room_id;
        let replayId = roomState.replay_id;
        let boardSize = roomState.board.size();
        let moveCount = roomState.board.total_steps();
        let seatsSnapshot = roomState.seats.clone();
        let replayActions = roomState.replay_actions.clone();
        gomokuRoomActor.close();

        let roomConfig = self.room_config.get();
        let roomProtoManager = self.room_proto_manager.arc();
        let rankConfig = self.rank_config.arc();
        let rankRedisManager = self.rank_redis_manager.arc();

        // 2. 异步归档 72 逻辑小时五子棋棋谱至 MongoDB
        tokio::spawn(async move {
            let endedAtMillis = GameClock::global().now_millis();
            let expireAtMillis =
                endedAtMillis + (roomConfig.replay_retention_hours as i64) * 3_600_000;

            let blackSeat = seatsSnapshot
                .iter()
                .find(|roomSeat| roomSeat.color == GomokuPieceColor::GomokuPieceBlack)
                .cloned();
            let whiteSeat = seatsSnapshot
                .iter()
                .find(|roomSeat| roomSeat.color == GomokuPieceColor::GomokuPieceWhite)
                .cloned();

            if let (Some(blackSeat), Some(whiteSeat)) = (blackSeat, whiteSeat) {
                let replayDocument = DbGomokuReplay {
                    replay_id: replayId,
                    board_size: boardSize,
                    black_player_id: blackSeat.brief.player_id,
                    black_nickname: blackSeat.brief.nickname.clone(),
                    white_player_id: whiteSeat.brief.player_id,
                    white_nickname: whiteSeat.brief.nickname.clone(),
                    winner_color: winnerColor as i32,
                    reason: gameOverReason as i32,
                    move_count: moveCount,
                    ended_at: BsonDateTime::from_millis(endedAtMillis),
                    expire_at: BsonDateTime::from_millis(expireAtMillis),
                    actions: replayActions,
                };
                if let Err(insertError) = Db::global().db_gomoku_replay.insert(&replayDocument).await
                {
                    error!(
                        "归档五子棋终局棋谱失败: roomId={}, replayId={}, err={:?}",
                        roomId, replayId, insertError
                    );
                } else {
                    info!(
                        "归档五子棋棋谱成功: replayId={}, roomId={}, moves={}, actions={}",
                        replayId,
                        roomId,
                        replayDocument.move_count,
                        replayDocument.actions.len()
                    );
                }
            }

            // 3. 逐席位回调所属 Game 节点结算，失败时执行离线直写 MongoDB 与刷榜兜底
            let mut settleDetails = Vec::with_capacity(seatsSnapshot.len());
            let mut playerIds = Vec::with_capacity(seatsSnapshot.len());
            for roomSeat in &seatsSnapshot {
                let playerId = roomSeat.brief.player_id;
                playerIds.push(playerId);
                let (outcome, beansDelta, scoreDelta) =
                    if winnerColor == GomokuPieceColor::GomokuPieceNone {
                        (3, roomConfig.draw_refund_beans, roomConfig.score_draw_delta)
                    } else if roomSeat.color == winnerColor {
                        (1, roomConfig.win_reward_beans, roomConfig.score_win_delta)
                    } else {
                        (2, 0, roomConfig.score_lose_delta)
                    };

                let settleAsk = GameGomokuSettleAsk {
                    player_id: playerId,
                    room_id: roomId,
                    outcome,
                    beans_delta: beansDelta,
                    score_delta: scoreDelta,
                    winner_color: winnerColor as i32,
                    winner_player_id: winnerPlayerId,
                    reason: gameOverReason as i32,
                    replay_id: replayId,
                    ended_at_millis: endedAtMillis,
                    move_count: moveCount,
                };

                let settleAnswer = Cluster::call_game(
                    roomSeat.game_node_id,
                    move |mut gameClient| async move {
                        gameClient
                            .notify_gomoku_game_settle(Cluster::request(settleAsk))
                            .await
                    },
                )
                .await;

                let (newBeans, newScore) = match settleAnswer {
                    Some(answer) if answer.ok => (answer.new_beans, answer.new_score),
                    _ => {
                        warn!(
                            "回调 game{} 结算失败，启动离线直写兜底: playerId={}",
                            roomSeat.game_node_id, playerId
                        );
                        Self::offline_settle_fallback(
                            &rankConfig,
                            &rankRedisManager,
                            playerId,
                            outcome,
                            beansDelta,
                            scoreDelta,
                        )
                        .await
                        .unwrap_or((
                            (roomSeat.brief.beans + beansDelta).max(0),
                            (roomSeat.brief.score + scoreDelta).max(0),
                        ))
                    }
                };

                settleDetails.push(GomokuSettleDetail {
                    player_id: playerId,
                    nickname: roomSeat.brief.nickname.clone(),
                    color: roomSeat.color as i32,
                    beans_delta: beansDelta,
                    new_beans: newBeans,
                    score_delta: scoreDelta,
                    new_score: newScore,
                });
            }

            // 4. 向双方广播终局结算详情并通知 Center 清理房间路由索引
            let gameOverPush = roomProtoManager.build_game_over_push(
                roomId,
                winnerColor,
                winnerPlayerId,
                gameOverReason,
                settleDetails,
            );
            for roomSeat in &seatsSnapshot {
                Self::post_to_seat(roomSeat, &gameOverPush);
            }

            Cluster::post_center(move |mut centerClient| async move {
                centerClient
                    .gomoku_room_finished(Cluster::request(CenterGomokuRoomFinishedAsk {
                        room_id: roomId,
                        player_ids: playerIds,
                    }))
                    .await
            });

            info!(
                "五子棋房间终局结算完成并销毁: roomId={}, winnerColor={:?}, reason={:?}",
                roomId, winnerColor, gameOverReason
            );
        });
    }

    async fn offline_settle_fallback(
        rankConfig: &RankConfigModule,
        rankRedisManager: &RankRedisManager,
        playerId: i64,
        outcome: i32,
        beansDelta: i64,
        scoreDelta: i32,
    ) -> Option<(i64, i32)> {
        // 1. 读取玩家 MongoDB 主档，累加胜负战绩与豆子积分后写回数据库
        let mut dbPlayer = Db::global().db_player.find_by_id(playerId).await.ok()??;
        dbPlayer.beans = (dbPlayer.beans + beansDelta).max(0);
        dbPlayer.score = (dbPlayer.score + scoreDelta).max(0);
        match outcome {
            1 => dbPlayer.gomoku_stats.wins += 1,
            2 => dbPlayer.gomoku_stats.losses += 1,
            _ => dbPlayer.gomoku_stats.draws += 1,
        }
        dbPlayer.updated_at = BsonDateTime::from_millis(GameClock::global().now_millis());
        let _ = Db::global().db_player.replace(&dbPlayer).await;

        // 2. 同步刷新 Redis 排行榜元数据与积分榜/豆子榜分值
        let _ = rankRedisManager
            .update_player_meta(&RankPlayerMeta {
                player_id: dbPlayer.player_id,
                nickname: dbPlayer.nickname.clone(),
                avatar_id: dbPlayer.avatar_id,
                frame_id: dbPlayer.frame_id,
            })
            .await;
        if let Some(scoreRankConfig) = rankConfig.get_by_rank_type(RankType::RankScore) {
            let _ = rankRedisManager
                .update_rank_score(
                    &scoreRankConfig.redis_key,
                    dbPlayer.player_id,
                    dbPlayer.score as i64,
                )
                .await;
        }
        if let Some(beansRankConfig) = rankConfig.get_by_rank_type(RankType::RankBeans) {
            let _ = rankRedisManager
                .update_rank_score(
                    &beansRankConfig.redis_key,
                    dbPlayer.player_id,
                    dbPlayer.beans,
                )
                .await;
        }
        Some((dbPlayer.beans, dbPlayer.score))
    }
}
