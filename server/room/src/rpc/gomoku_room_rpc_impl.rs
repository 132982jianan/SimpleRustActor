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
        request: Request<GomokuRoomCreateAsk>,
    ) -> Result<Response<GomokuRoomCreateAnswer>, Status> {
        let ans = self
            .gomoku_room_service
            .create_room(request.into_inner())
            .await
            .unwrap_or(GomokuRoomCreateAnswer {
                ok: false,
                message: "房间已存在或正在停服".to_string(),
            });
        Ok(Response::new(ans))
    }

    async fn player_reconnect(
        &self,
        request: Request<GomokuRoomPlayerReconnectAsk>,
    ) -> Result<Response<GomokuRoomPlayerReconnectAnswer>, Status> {
        let ans = self
            .gomoku_room_service
            .player_reconnect(request.into_inner())
            .await
            .unwrap_or(GomokuRoomPlayerReconnectAnswer {
                ok: false,
                code: ErrorCode::GomokuRoomNotFound as i32,
            });
        Ok(Response::new(ans))
    }

    async fn player_offline(
        &self,
        request: Request<GomokuRoomPlayerOfflineAsk>,
    ) -> Result<Response<GomokuRoomPlayerOfflineAnswer>, Status> {
        let ans = self
            .gomoku_room_service
            .player_offline(request.into_inner())
            .await
            .unwrap_or(GomokuRoomPlayerOfflineAnswer {
                ok: false,
                code: ErrorCode::GomokuRoomNotFound as i32,
            });
        Ok(Response::new(ans))
    }

    async fn gomoku_move(
        &self,
        request: Request<GomokuRoomMoveAsk>,
    ) -> Result<Response<GomokuRoomMoveAnswer>, Status> {
        let ans = self
            .gomoku_room_service
            .gomoku_move(request.into_inner())
            .await
            .unwrap_or(GomokuRoomMoveAnswer {
                response: Some(GomokuMoveResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        Ok(Response::new(ans))
    }

    async fn gomoku_resign(
        &self,
        request: Request<GomokuRoomResignAsk>,
    ) -> Result<Response<GomokuRoomResignAnswer>, Status> {
        let ans = self
            .gomoku_room_service
            .gomoku_resign(request.into_inner())
            .await
            .unwrap_or(GomokuRoomResignAnswer {
                response: Some(GomokuResignResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        Ok(Response::new(ans))
    }

    async fn gomoku_draw_offer(
        &self,
        request: Request<GomokuRoomDrawOfferAsk>,
    ) -> Result<Response<GomokuRoomDrawOfferAnswer>, Status> {
        let ans = self
            .gomoku_room_service
            .gomoku_draw_offer(request.into_inner())
            .await
            .unwrap_or(GomokuRoomDrawOfferAnswer {
                response: Some(GomokuDrawOfferResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        Ok(Response::new(ans))
    }

    async fn gomoku_draw_respond(
        &self,
        request: Request<GomokuRoomDrawRespondAsk>,
    ) -> Result<Response<GomokuRoomDrawRespondAnswer>, Status> {
        let ans = self
            .gomoku_room_service
            .gomoku_draw_respond(request.into_inner())
            .await
            .unwrap_or(GomokuRoomDrawRespondAnswer {
                response: Some(GomokuDrawRespondResp {
                    code: ErrorCode::GomokuRoomNotFound as i32,
                }),
            });
        Ok(Response::new(ans))
    }

    async fn gomoku_room_chat_history(
        &self,
        request: Request<GomokuRoomChatHistoryAsk>,
    ) -> Result<Response<GomokuRoomChatHistoryAnswer>, Status> {
        let ask = request.into_inner();
        let room_id = ask.room_id;
        let ans = self
            .gomoku_room_service
            .chat_history(ask)
            .await
            .unwrap_or(GomokuRoomChatHistoryAnswer {
                response: Some(ChatHistoryResp {
                    code: ErrorCode::ChatNotInRoom as i32,
                    channel: ChatChannel::ChatRoom as i32,
                    target_id: room_id,
                    messages: Vec::new(),
                }),
            });
        Ok(Response::new(ans))
    }

    async fn gomoku_room_chat_send(
        &self,
        request: Request<GomokuRoomChatSendAsk>,
    ) -> Result<Response<GomokuRoomChatSendAnswer>, Status> {
        let ans = self
            .gomoku_room_service
            .chat_send(request.into_inner())
            .await
            .unwrap_or(GomokuRoomChatSendAnswer {
                response: Some(ChatSendResp {
                    code: ErrorCode::ChatNotInRoom as i32,
                }),
            });
        Ok(Response::new(ans))
    }
}
