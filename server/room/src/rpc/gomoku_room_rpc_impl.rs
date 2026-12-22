use crate::modules::gomoku::GomokuRoomService;
use common::di::{Inject, Injectable};
use common::proto::proto::{
    ChatChannel, ChatHistoryResp, ChatSendResp, ErrorCode, GomokuDrawOfferResp,
    GomokuDrawRespondResp, GomokuMoveResp, GomokuResignResp,
};
use common::proto::rpc::gomoku_room_rpc_service_server::GomokuRoomRpcService;
use common::proto::rpc::{
    GomokuRoomChatHistoryAnswer, GomokuRoomChatHistoryAsk, GomokuRoomChatSendAnswer,
    GomokuRoomChatSendAsk, GomokuRoomCreateAnswer, GomokuRoomCreateAsk,
    GomokuRoomDrawOfferAnswer, GomokuRoomDrawOfferAsk, GomokuRoomDrawRespondAnswer,
    GomokuRoomDrawRespondAsk, GomokuRoomMoveAnswer, GomokuRoomMoveAsk,
    GomokuRoomPlayerOfflineAnswer, GomokuRoomPlayerOfflineAsk, GomokuRoomPlayerReconnectAnswer,
    GomokuRoomPlayerReconnectAsk, GomokuRoomResignAnswer, GomokuRoomResignAsk,
};
use tonic::{Request, Response, Status};

/// Room 节点五子棋玩法 gRPC 服务实现（通过 #[inject] 自动注入 GomokuRoomService）
#[derive(Clone, Default, Injectable)]
pub struct GomokuRoomRpcImpl {
    // 五子棋房间领域服务：将外部 gRPC 调用统一转发至对应 roomId 的 GomokuRoomActor
    #[inject]
    gomoku_room_service: Inject<GomokuRoomService>,
}

#[tonic::async_trait]
impl GomokuRoomRpcService for GomokuRoomRpcImpl {
    async fn create_gomoku_room(
        &self,
        grpcRequest: Request<GomokuRoomCreateAsk>,
    ) -> Result<Response<GomokuRoomCreateAnswer>, Status> {
        let createRoomAnswer = self
            .gomoku_room_service
            .call_gomoku_room_actor_create(grpcRequest.into_inner())
            .await
            .unwrap_or(GomokuRoomCreateAnswer {
                ok: false,
                message: "房间已存在或正在停服".to_string(),
            });
        Ok(Response::new(createRoomAnswer))
    }

    async fn player_reconnect(
        &self,
        grpcRequest: Request<GomokuRoomPlayerReconnectAsk>,
    ) -> Result<Response<GomokuRoomPlayerReconnectAnswer>, Status> {
        let reconnectAnswer = self
            .gomoku_room_service
            .call_gomoku_room_actor_player_reconnect(grpcRequest.into_inner())
            .await
            .unwrap_or(GomokuRoomPlayerReconnectAnswer {
                ok: false,
                code: ErrorCode::GomokuRoomNotFound as i32,
            });
        Ok(Response::new(reconnectAnswer))
    }

    async fn player_offline(
        &self,
        grpcRequest: Request<GomokuRoomPlayerOfflineAsk>,
    ) -> Result<Response<GomokuRoomPlayerOfflineAnswer>, Status> {
        let offlineAnswer = self
            .gomoku_room_service
            .call_gomoku_room_actor_player_offline(grpcRequest.into_inner())
            .await
            .unwrap_or(GomokuRoomPlayerOfflineAnswer {
                ok: false,
                code: ErrorCode::GomokuRoomNotFound as i32,
            });
        Ok(Response::new(offlineAnswer))
    }

    async fn gomoku_move(
        &self,
        grpcRequest: Request<GomokuRoomMoveAsk>,
    ) -> Result<Response<GomokuRoomMoveAnswer>, Status> {
        let moveAnswer = self
            .gomoku_room_service
            .call_gomoku_room_actor_move(grpcRequest.into_inner())
            .await
            .unwrap_or(GomokuRoomMoveAnswer {
                response: Some(GomokuMoveResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        Ok(Response::new(moveAnswer))
    }

    async fn gomoku_resign(
        &self,
        grpcRequest: Request<GomokuRoomResignAsk>,
    ) -> Result<Response<GomokuRoomResignAnswer>, Status> {
        let resignAnswer = self
            .gomoku_room_service
            .call_gomoku_room_actor_resign(grpcRequest.into_inner())
            .await
            .unwrap_or(GomokuRoomResignAnswer {
                response: Some(GomokuResignResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        Ok(Response::new(resignAnswer))
    }

    async fn gomoku_draw_offer(
        &self,
        grpcRequest: Request<GomokuRoomDrawOfferAsk>,
    ) -> Result<Response<GomokuRoomDrawOfferAnswer>, Status> {
        let drawOfferAnswer = self
            .gomoku_room_service
            .call_gomoku_room_actor_draw_offer(grpcRequest.into_inner())
            .await
            .unwrap_or(GomokuRoomDrawOfferAnswer {
                response: Some(GomokuDrawOfferResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        Ok(Response::new(drawOfferAnswer))
    }

    async fn gomoku_draw_respond(
        &self,
        grpcRequest: Request<GomokuRoomDrawRespondAsk>,
    ) -> Result<Response<GomokuRoomDrawRespondAnswer>, Status> {
        let drawRespondAnswer = self
            .gomoku_room_service
            .call_gomoku_room_actor_draw_respond(grpcRequest.into_inner())
            .await
            .unwrap_or(GomokuRoomDrawRespondAnswer {
                response: Some(GomokuDrawRespondResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        Ok(Response::new(drawRespondAnswer))
    }

    async fn gomoku_room_chat_history(
        &self,
        grpcRequest: Request<GomokuRoomChatHistoryAsk>,
    ) -> Result<Response<GomokuRoomChatHistoryAnswer>, Status> {
        let chatHistoryAsk = grpcRequest.into_inner();
        let roomId = chatHistoryAsk.room_id;
        let chatHistoryAnswer = self
            .gomoku_room_service
            .call_gomoku_room_actor_chat_history(chatHistoryAsk)
            .await
            .unwrap_or(GomokuRoomChatHistoryAnswer {
                response: Some(ChatHistoryResp {
                    code: ErrorCode::ChatNotInRoom as i32,
                    channel: ChatChannel::ChatRoom as i32,
                    target_id: roomId,
                    messages: Vec::new(),
                }),
            });
        Ok(Response::new(chatHistoryAnswer))
    }

    async fn gomoku_room_chat_send(
        &self,
        grpcRequest: Request<GomokuRoomChatSendAsk>,
    ) -> Result<Response<GomokuRoomChatSendAnswer>, Status> {
        let chatSendAnswer = self
            .gomoku_room_service
            .call_gomoku_room_actor_chat_send(grpcRequest.into_inner())
            .await
            .unwrap_or(GomokuRoomChatSendAnswer {
                response: Some(ChatSendResp {
                    code: ErrorCode::ChatNotInRoom as i32,
                }),
            });
        Ok(Response::new(chatSendAnswer))
    }
}
