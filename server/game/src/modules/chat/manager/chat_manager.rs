use crate::modules::chat::manager::ChatProtoManager;
use crate::modules::player::actor::PlayerActor;
use crate::modules::player::PlayerService;
use common::di::{Inject, Injectable};
use common::proto::proto::{ChatChannel, ChatHistoryReq, ChatSendReq, ErrorCode};
use common::proto::rpc::{GomokuRoomChatHistoryAsk, GomokuRoomChatSendAsk};
use common::rpc::Cluster;

/*
 功能：房间聊天核心管理器（负责校验房间频道并转发 Room 节点读写房间聊天历史）。
 */
#[derive(Default, Injectable)]
pub struct ChatManager {
    // 玩家领域服务：用于向玩家客户端发送聊天历史与发送结果响应
    #[inject]
    player_service: Inject<PlayerService>,
    // 聊天协议组装管理器：统一构造聊天异常或兜底响应协议
    #[inject]
    chat_proto_manager: Inject<ChatProtoManager>,
}

impl ChatManager {
    /// 处理房间聊天历史查询请求（仅路由五子棋房间频道 ChatRoom）
    pub async fn handle_chat_history(
        &self,
        playerActor: &mut PlayerActor,
        chatHistoryRequest: ChatHistoryReq,
    ) {
        // 1. 校验聊天频道类型及玩家当前是否处于活跃五子棋房间
        let Some(playerState) = playerActor.state() else {
            return;
        };
        if chatHistoryRequest.channel != ChatChannel::ChatRoom as i32 {
            let errorResponse = self.chat_proto_manager.build_chat_history_error_resp(
                ErrorCode::ErrInvalidParam,
                chatHistoryRequest.channel,
                0,
            );
            self.player_service
                .post_to_client(playerState, &errorResponse);
            return;
        }
        if playerState.room_id <= 0 || playerState.room_node_id <= 0 {
            let errorResponse = self.chat_proto_manager.build_chat_history_error_resp(
                ErrorCode::ChatNotInRoom,
                ChatChannel::ChatRoom as i32,
                0,
            );
            self.player_service
                .post_to_client(playerState, &errorResponse);
            return;
        }

        // 2. 远程调用所在 Room 节点拉取房间聊天历史，失败时返回不在房间兜底响应
        let playerId = playerState.player.player_id;
        let roomId = playerState.room_id;
        let roomNodeId = playerState.room_node_id;
        let chatHistoryResponse =
            Cluster::call_gomoku_room(roomNodeId, move |mut roomClient| async move {
                roomClient
                    .gomoku_room_chat_history(Cluster::request(GomokuRoomChatHistoryAsk {
                        player_id: playerId,
                        room_id: roomId,
                    }))
                    .await
            })
            .await
            .and_then(|answer| answer.response)
            .unwrap_or_else(|| {
                self.chat_proto_manager.build_chat_history_error_resp(
                    ErrorCode::ChatNotInRoom,
                    ChatChannel::ChatRoom as i32,
                    roomId,
                )
            });

        // 3. 将房间聊天历史响应下发给玩家客户端
        self.player_service
            .post_to_client(playerState, &chatHistoryResponse);
    }

    /// 处理发送房间聊天消息请求（仅路由五子棋房间频道 ChatRoom）
    pub async fn handle_chat_send(
        &self,
        playerActor: &mut PlayerActor,
        chatSendRequest: ChatSendReq,
    ) {
        // 1. 校验聊天频道类型及玩家当前是否处于活跃五子棋房间
        let Some(playerState) = playerActor.state() else {
            return;
        };
        if chatSendRequest.channel != ChatChannel::ChatRoom as i32 {
            let errorResponse = self
                .chat_proto_manager
                .build_chat_send_resp(ErrorCode::ErrInvalidParam);
            self.player_service
                .post_to_client(playerState, &errorResponse);
            return;
        }
        if playerState.room_id <= 0 || playerState.room_node_id <= 0 {
            let errorResponse = self
                .chat_proto_manager
                .build_chat_send_resp(ErrorCode::ChatNotInRoom);
            self.player_service
                .post_to_client(playerState, &errorResponse);
            return;
        }

        // 2. 转发聊天发送请求至所在 Room 节点，失败时返回不在房间兜底响应
        let playerId = playerState.player.player_id;
        let roomId = playerState.room_id;
        let roomNodeId = playerState.room_node_id;
        let chatSendResponse =
            Cluster::call_gomoku_room(roomNodeId, move |mut roomClient| async move {
                roomClient
                    .gomoku_room_chat_send(Cluster::request(GomokuRoomChatSendAsk {
                        player_id: playerId,
                        room_id: roomId,
                        request: Some(chatSendRequest),
                    }))
                    .await
            })
            .await
            .and_then(|answer| answer.response)
            .unwrap_or_else(|| {
                self.chat_proto_manager
                    .build_chat_send_resp(ErrorCode::ChatNotInRoom)
            });

        // 3. 将聊天发送结果响应下发给玩家客户端
        self.player_service
            .post_to_client(playerState, &chatSendResponse);
    }
}
