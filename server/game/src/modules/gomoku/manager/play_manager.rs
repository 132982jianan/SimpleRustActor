use crate::modules::gomoku::manager::GomokuProtoManager;
use crate::modules::player::actor::PlayerActor;
use crate::modules::player::PlayerService;
use common::di::{Inject, Injectable};
use common::proto::proto::{ErrorCode, GomokuDrawRespondReq, GomokuMoveReq};
use common::proto::rpc::{
    GomokuRoomDrawOfferAsk, GomokuRoomDrawRespondAsk, GomokuRoomMoveAsk, GomokuRoomResignAsk,
};
use common::rpc::Cluster;

/*
 功能：五子棋局内操作转发管理器（落子 / 认输 / 求和 / 回应求和 -> Room）。
 */
#[derive(Default, Injectable)]
pub struct GomokuPlayManager {
    // 玩家领域服务：用于将 Room 返回的对局操作响应下发给玩家客户端
    #[inject]
    player_service: Inject<PlayerService>,
    // 五子棋协议组装管理器：统一构建落子、认输与求和的异常兜底响应协议
    #[inject]
    gomoku_proto_manager: Inject<GomokuProtoManager>,
}

impl GomokuPlayManager {
    /// 转发玩家五子棋落子请求至对应 Room 节点并将响应回传客户端
    pub async fn handle_move(
        &self,
        playerActor: &mut PlayerActor,
        gomokuMoveRequest: GomokuMoveReq,
    ) {
        // 1. 校验玩家当前绑定了有效的五子棋房间与 Room 节点
        let Some(playerState) = playerActor.state() else {
            return;
        };
        if playerState.room_id <= 0 || playerState.room_node_id <= 0 {
            let errorResponse = self
                .gomoku_proto_manager
                .build_move_resp(ErrorCode::GomokuRoomNotFound);
            self.player_service
                .post_to_client(playerState, &errorResponse);
            return;
        }
        // 2. 转发落子请求至 Room 节点并将响应回传客户端
        let playerId = playerState.player.player_id;
        let roomId = playerState.room_id;
        let roomNodeId = playerState.room_node_id;
        let gomokuMoveResponse =
            Cluster::call_gomoku_room(roomNodeId, move |mut roomClient| async move {
                roomClient
                    .gomoku_move(Cluster::request(GomokuRoomMoveAsk {
                        player_id: playerId,
                        room_id: roomId,
                        request: Some(gomokuMoveRequest),
                    }))
                    .await
            })
            .await
            .and_then(|answer| answer.response)
            .unwrap_or_else(|| {
                self.gomoku_proto_manager
                    .build_move_resp(ErrorCode::GomokuRoomNotFound)
            });
        self.player_service
            .post_to_client(playerState, &gomokuMoveResponse);
    }

    /// 转发玩家认输请求至对应 Room 节点并将响应回传客户端
    pub async fn handle_resign(&self, playerActor: &mut PlayerActor) {
        // 1. 校验玩家当前绑定了有效的五子棋房间与 Room 节点
        let Some(playerState) = playerActor.state() else {
            return;
        };
        if playerState.room_id <= 0 || playerState.room_node_id <= 0 {
            let errorResponse = self
                .gomoku_proto_manager
                .build_resign_resp(ErrorCode::GomokuRoomNotFound);
            self.player_service
                .post_to_client(playerState, &errorResponse);
            return;
        }
        // 2. 转发认输请求至 Room 节点并将响应回传客户端
        let playerId = playerState.player.player_id;
        let roomId = playerState.room_id;
        let roomNodeId = playerState.room_node_id;
        let gomokuResignResponse =
            Cluster::call_gomoku_room(roomNodeId, move |mut roomClient| async move {
                roomClient
                    .gomoku_resign(Cluster::request(GomokuRoomResignAsk {
                        player_id: playerId,
                        room_id: roomId,
                    }))
                    .await
            })
            .await
            .and_then(|answer| answer.response)
            .unwrap_or_else(|| {
                self.gomoku_proto_manager
                    .build_resign_resp(ErrorCode::GomokuRoomNotFound)
            });
        self.player_service
            .post_to_client(playerState, &gomokuResignResponse);
    }

    /// 转发玩家发起求和请求至对应 Room 节点并将响应回传客户端
    pub async fn handle_draw_offer(&self, playerActor: &mut PlayerActor) {
        // 1. 校验玩家当前绑定了有效的五子棋房间与 Room 节点
        let Some(playerState) = playerActor.state() else {
            return;
        };
        if playerState.room_id <= 0 || playerState.room_node_id <= 0 {
            let errorResponse = self
                .gomoku_proto_manager
                .build_draw_offer_resp(ErrorCode::GomokuRoomNotFound);
            self.player_service
                .post_to_client(playerState, &errorResponse);
            return;
        }
        // 2. 转发发起求和请求至 Room 节点并将响应回传客户端
        let playerId = playerState.player.player_id;
        let roomId = playerState.room_id;
        let roomNodeId = playerState.room_node_id;
        let gomokuDrawOfferResponse =
            Cluster::call_gomoku_room(roomNodeId, move |mut roomClient| async move {
                roomClient
                    .gomoku_draw_offer(Cluster::request(GomokuRoomDrawOfferAsk {
                        player_id: playerId,
                        room_id: roomId,
                    }))
                    .await
            })
            .await
            .and_then(|answer| answer.response)
            .unwrap_or_else(|| {
                self.gomoku_proto_manager
                    .build_draw_offer_resp(ErrorCode::GomokuRoomNotFound)
            });
        self.player_service
            .post_to_client(playerState, &gomokuDrawOfferResponse);
    }

    /// 转发玩家回应求和请求至对应 Room 节点并将响应回传客户端
    pub async fn handle_draw_respond(
        &self,
        playerActor: &mut PlayerActor,
        gomokuDrawRespondRequest: GomokuDrawRespondReq,
    ) {
        // 1. 校验玩家当前绑定了有效的五子棋房间与 Room 节点
        let Some(playerState) = playerActor.state() else {
            return;
        };
        if playerState.room_id <= 0 || playerState.room_node_id <= 0 {
            let errorResponse = self
                .gomoku_proto_manager
                .build_draw_respond_resp(ErrorCode::GomokuRoomNotFound);
            self.player_service
                .post_to_client(playerState, &errorResponse);
            return;
        }
        // 2. 转发回应求和请求至 Room 节点并将响应回传客户端
        let playerId = playerState.player.player_id;
        let roomId = playerState.room_id;
        let roomNodeId = playerState.room_node_id;
        let gomokuDrawRespondResponse =
            Cluster::call_gomoku_room(roomNodeId, move |mut roomClient| async move {
                roomClient
                    .gomoku_draw_respond(Cluster::request(GomokuRoomDrawRespondAsk {
                        player_id: playerId,
                        room_id: roomId,
                        request: Some(gomokuDrawRespondRequest),
                    }))
                    .await
            })
            .await
            .and_then(|answer| answer.response)
            .unwrap_or_else(|| {
                self.gomoku_proto_manager
                    .build_draw_respond_resp(ErrorCode::GomokuRoomNotFound)
            });
        self.player_service
            .post_to_client(playerState, &gomokuDrawRespondResponse);
    }
}
