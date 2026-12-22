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
    /// 受理 Center 发来的五子棋建房 RPC 请求并创建对应房间 Actor
    async fn create_gomoku_room(
        &self,
        grpcRequest: Request<GomokuRoomCreateAsk>,
    ) -> Result<Response<GomokuRoomCreateAnswer>, Status> {
        // 1. 转发建房请求至 GomokuRoomService，失败时兜底返回房间已存在或停服错误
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

    /// 受理玩家断线重连 RPC 请求并恢复房间快照与路由
    async fn player_reconnect(
        &self,
        grpcRequest: Request<GomokuRoomPlayerReconnectAsk>,
    ) -> Result<Response<GomokuRoomPlayerReconnectAnswer>, Status> {
        // 1. 转发断线重连请求至 GomokuRoomService，房间不存在时返回兜底错误码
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

    /// 受理玩家离线通知 RPC 请求并更新房间内在线状态
    async fn player_offline(
        &self,
        grpcRequest: Request<GomokuRoomPlayerOfflineAsk>,
    ) -> Result<Response<GomokuRoomPlayerOfflineAnswer>, Status> {
        // 1. 转发玩家离线通知至 GomokuRoomService，房间不存在时返回兜底错误码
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

    /// 受理玩家落子 RPC 请求并转发至对应 GomokuRoomActor
    async fn gomoku_move(
        &self,
        grpcRequest: Request<GomokuRoomMoveAsk>,
    ) -> Result<Response<GomokuRoomMoveAnswer>, Status> {
        // 1. 转发落子请求至 GomokuRoomService，房间不存在时返回兜底响应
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

    /// 受理玩家认输 RPC 请求并转发至对应 GomokuRoomActor
    async fn gomoku_resign(
        &self,
        grpcRequest: Request<GomokuRoomResignAsk>,
    ) -> Result<Response<GomokuRoomResignAnswer>, Status> {
        // 1. 转发认输请求至 GomokuRoomService，房间不存在时返回兜底响应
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

    /// 受理玩家发起求和 RPC 请求并转发至对应 GomokuRoomActor
    async fn gomoku_draw_offer(
        &self,
        grpcRequest: Request<GomokuRoomDrawOfferAsk>,
    ) -> Result<Response<GomokuRoomDrawOfferAnswer>, Status> {
        // 1. 转发发起求和请求至 GomokuRoomService，房间不存在时返回兜底响应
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

    /// 受理玩家回应求和 RPC 请求并转发至对应 GomokuRoomActor
    async fn gomoku_draw_respond(
        &self,
        grpcRequest: Request<GomokuRoomDrawRespondAsk>,
    ) -> Result<Response<GomokuRoomDrawRespondAnswer>, Status> {
        // 1. 转发回应求和请求至 GomokuRoomService，房间不存在时返回兜底响应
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

    /// 受理房间聊天历史查询 RPC 请求并转发至对应 GomokuRoomActor
    async fn gomoku_room_chat_history(
        &self,
        grpcRequest: Request<GomokuRoomChatHistoryAsk>,
    ) -> Result<Response<GomokuRoomChatHistoryAnswer>, Status> {
        // 1. 提取房间号并转发聊天历史查询至 GomokuRoomService，兜底不在房间响应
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

    /// 受理房间聊天发送 RPC 请求并转发至对应 GomokuRoomActor
    async fn gomoku_room_chat_send(
        &self,
        grpcRequest: Request<GomokuRoomChatSendAsk>,
    ) -> Result<Response<GomokuRoomChatSendAnswer>, Status> {
        // 1. 转发房间聊天发送请求至 GomokuRoomService，兜底不在房间响应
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
