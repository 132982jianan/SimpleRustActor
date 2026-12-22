use crate::modules::gomoku_match::GomokuMatchService;
use crate::modules::gomoku_room_mgr::GomokuRoomMgrService;
use common::di::{Inject, Injectable};
use common::proto::proto::ErrorCode;
use common::proto::rpc::center_rpc_service_server::CenterRpcService;
use common::proto::rpc::{
    CenterCancelGomokuMatchAnswer, CenterCancelGomokuMatchAsk,
    CenterCleanExpiredGomokuReplaysAnswer, CenterCleanExpiredGomokuReplaysAsk,
    CenterGomokuRoomFinishedAnswer, CenterGomokuRoomFinishedAsk, CenterJoinGomokuMatchAnswer,
    CenterJoinGomokuMatchAsk, CenterPlayerOfflineAnswer, CenterPlayerOfflineAsk,
    CenterPlayerOnlineAnswer, CenterPlayerOnlineAsk, CenterUpdateBriefAnswer, CenterUpdateBriefAsk,
    GomokuRoomPlayerOfflineAsk,
};
use common::rpc::Cluster;
use tonic::{Request, Response, Status};

/// Center 节点 gRPC 业务入口（通过 #[inject] 自动注入 GomokuMatchService 与 GomokuRoomMgrService）
#[derive(Clone, Default, Injectable)]
pub struct CenterRpcImpl {
    // 五子棋匹配领域服务：受理 Game 发来的加入与取消匹配队列 RPC 请求
    #[inject]
    gomoku_match_service: Inject<GomokuMatchService>,
    // 五子棋房间总控领域服务：受理上下线路由查询、终局清理与过期棋谱清理 RPC 请求
    #[inject]
    gomoku_room_mgr_service: Inject<GomokuRoomMgrService>,
}

#[tonic::async_trait]
impl CenterRpcService for CenterRpcImpl {
    async fn player_online(
        &self,
        grpcRequest: Request<CenterPlayerOnlineAsk>,
    ) -> Result<Response<CenterPlayerOnlineAnswer>, Status> {
        let playerOnlineAsk = grpcRequest.into_inner();
        let playerId = playerOnlineAsk
            .brief
            .map(|playerBrief| playerBrief.player_id)
            .unwrap_or(0);
        let roomRouteOption = self
            .gomoku_room_mgr_service
            .call_gomoku_room_mgr_actor_query_player(playerId)
            .await;
        Ok(Response::new(match roomRouteOption {
            Some(roomRouteAnswer) => CenterPlayerOnlineAnswer {
                in_room: roomRouteAnswer.in_room,
                room_id: roomRouteAnswer.room_id,
                room_node_id: roomRouteAnswer.room_node_id,
            },
            None => CenterPlayerOnlineAnswer::default(),
        }))
    }

    async fn player_offline(
        &self,
        grpcRequest: Request<CenterPlayerOfflineAsk>,
    ) -> Result<Response<CenterPlayerOfflineAnswer>, Status> {
        let playerOfflineAsk = grpcRequest.into_inner();
        let removedFromGomokuMatch = self
            .gomoku_match_service
            .call_gomoku_match_actor_cancel(playerOfflineAsk.player_id)
            .await
            .map(|cancelAnswer| cancelAnswer.removed)
            .unwrap_or(false);

        if let Some(roomRouteAnswer) = self
            .gomoku_room_mgr_service
            .call_gomoku_room_mgr_actor_query_player(playerOfflineAsk.player_id)
            .await
        {
            if roomRouteAnswer.in_room {
                let roomOfflineAsk = GomokuRoomPlayerOfflineAsk {
                    room_id: roomRouteAnswer.room_id,
                    player_id: playerOfflineAsk.player_id,
                };
                Cluster::post_gomoku_room(
                    roomRouteAnswer.room_node_id,
                    move |mut roomClient| async move {
                        roomClient
                            .player_offline(Cluster::request(roomOfflineAsk))
                            .await
                    },
                );
            }
        }

        Ok(Response::new(CenterPlayerOfflineAnswer {
            ok: true,
            removed_from_gomoku_match: removedFromGomokuMatch,
        }))
    }

    async fn update_player_brief(
        &self,
        _grpcRequest: Request<CenterUpdateBriefAsk>,
    ) -> Result<Response<CenterUpdateBriefAnswer>, Status> {
        Ok(Response::new(CenterUpdateBriefAnswer { ok: true }))
    }

    async fn join_gomoku_match(
        &self,
        grpcRequest: Request<CenterJoinGomokuMatchAsk>,
    ) -> Result<Response<CenterJoinGomokuMatchAnswer>, Status> {
        let joinMatchAnswer = self
            .gomoku_match_service
            .call_gomoku_match_actor_join(grpcRequest.into_inner())
            .await
            .unwrap_or(CenterJoinGomokuMatchAnswer {
                code: ErrorCode::ErrServerBusy as i32,
                queue_size: 0,
            });
        Ok(Response::new(joinMatchAnswer))
    }

    async fn cancel_gomoku_match(
        &self,
        grpcRequest: Request<CenterCancelGomokuMatchAsk>,
    ) -> Result<Response<CenterCancelGomokuMatchAnswer>, Status> {
        let cancelMatchAsk = grpcRequest.into_inner();
        let cancelMatchAnswer = self
            .gomoku_match_service
            .call_gomoku_match_actor_cancel(cancelMatchAsk.player_id)
            .await
            .unwrap_or(CenterCancelGomokuMatchAnswer {
                code: ErrorCode::ErrServerBusy as i32,
                removed: false,
            });
        Ok(Response::new(cancelMatchAnswer))
    }

    async fn gomoku_room_finished(
        &self,
        grpcRequest: Request<CenterGomokuRoomFinishedAsk>,
    ) -> Result<Response<CenterGomokuRoomFinishedAnswer>, Status> {
        let finishedOk = self
            .gomoku_room_mgr_service
            .call_gomoku_room_mgr_actor_room_finished(grpcRequest.into_inner())
            .await;
        Ok(Response::new(CenterGomokuRoomFinishedAnswer {
            ok: finishedOk,
        }))
    }

    async fn clean_expired_gomoku_replays(
        &self,
        grpcRequest: Request<CenterCleanExpiredGomokuReplaysAsk>,
    ) -> Result<Response<CenterCleanExpiredGomokuReplaysAnswer>, Status> {
        let cleanReplaysAsk = grpcRequest.into_inner();
        match self
            .gomoku_room_mgr_service
            .clean_expired_replays(cleanReplaysAsk.cutoff_millis)
            .await
        {
            Ok(deletedCount) => Ok(Response::new(CenterCleanExpiredGomokuReplaysAnswer {
                ok: true,
                deleted_count: deletedCount as i64,
            })),
            Err(cleanError) => Err(Status::internal(format!(
                "清理过期五子棋棋谱失败: {cleanError}"
            ))),
        }
    }
}
