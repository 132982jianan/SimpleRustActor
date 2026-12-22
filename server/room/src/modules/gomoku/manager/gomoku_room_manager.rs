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

    pub async fn handle_create(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomCreateAsk: GomokuRoomCreateAsk,
    ) -> Result<GomokuRoomCreateAnswer, String> {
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

    pub async fn handle_reconnect(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomPlayerReconnectAsk: GomokuRoomPlayerReconnectAsk,
    ) -> Result<GomokuRoomPlayerReconnectAnswer, String> {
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

        roomSeat.game_node_id = gomokuRoomPlayerReconnectAsk.new_game_node_id;
        roomSeat.online = true;
        if let Some(latestBrief) = gomokuRoomPlayerReconnectAsk.latest_brief {
            roomSeat.brief = latestBrief;
        }
        let reconnectedSeat = roomSeat.clone();
        let roomSnapshotPush = self.room_proto_manager.build_room_snapshot_push(roomState);
        Self::post_to_seat(&reconnectedSeat, &roomSnapshotPush);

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

    pub async fn handle_offline(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomPlayerOfflineAsk: GomokuRoomPlayerOfflineAsk,
    ) -> Result<GomokuRoomPlayerOfflineAnswer, String> {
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

    pub async fn handle_move(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomMoveAsk: GomokuRoomMoveAsk,
    ) -> Result<GomokuRoomMoveAnswer, String> {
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

    pub async fn handle_resign(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomResignAsk: GomokuRoomResignAsk,
    ) -> Result<GomokuRoomResignAnswer, String> {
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

    pub async fn handle_draw_offer(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomDrawOfferAsk: GomokuRoomDrawOfferAsk,
    ) -> Result<GomokuRoomDrawOfferAnswer, String> {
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

    pub async fn handle_draw_respond(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomDrawRespondAsk: GomokuRoomDrawRespondAsk,
    ) -> Result<GomokuRoomDrawRespondAnswer, String> {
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

    pub async fn handle_chat_history(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomChatHistoryAsk: GomokuRoomChatHistoryAsk,
    ) -> Result<GomokuRoomChatHistoryAnswer, String> {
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
        Ok(GomokuRoomChatHistoryAnswer {
            response: Some(ChatHistoryResp {
                code: ErrorCode::ErrOk as i32,
                channel: ChatChannel::ChatRoom as i32,
                target_id: roomState.room_id,
                messages: roomState.recent_chats.iter().cloned().collect(),
            }),
        })
    }

    pub async fn handle_chat_send(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomChatSendAsk: GomokuRoomChatSendAsk,
    ) -> Result<GomokuRoomChatSendAnswer, String> {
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

    pub async fn handle_shutdown(
        &self,
        gomokuRoomActor: &mut GomokuRoomActor,
        gomokuRoomShutdownAsk: GomokuRoomShutdownAsk,
    ) -> Result<ActorAnswer, String> {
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
        let Some(roomState) = gomokuRoomActor.state_mut() else {
            return;
        };
        if roomState.finished {
            return;
        }
        roomState.finished = true;
        roomState.pending_draw_offer_by = 0;

        // 立刻提取不可变终局快照并关闭房间 Actor，随后异步执行归档与回写结算，
        // 避免 PlayerActor -> RoomActor(handle_move/resign/draw) -> PlayerActor(notify_settle) 形成重入互等死锁。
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
