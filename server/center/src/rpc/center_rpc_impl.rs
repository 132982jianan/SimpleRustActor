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
        request: Request<CenterPlayerOnlineAsk>,
    ) -> Result<Response<CenterPlayerOnlineAnswer>, Status> {
        let ask = request.into_inner();
        let pid = ask.brief.map(|b| b.player_id).unwrap_or(0);
        let route = self.gomoku_room_mgr_service.query_player_room(pid).await;
        Ok(Response::new(match route {
            Some(r) => CenterPlayerOnlineAnswer {
                in_room: r.in_room,
                room_id: r.room_id,
                room_node_id: r.room_node_id,
            },
            None => CenterPlayerOnlineAnswer::default(),
        }))
    }

    async fn player_offline(
        &self,
        request: Request<CenterPlayerOfflineAsk>,
    ) -> Result<Response<CenterPlayerOfflineAnswer>, Status> {
        let ask = request.into_inner();
        let removed_from_gomoku_match = self
            .gomoku_match_service
            .cancel_match(ask.player_id)
            .await
            .map(|a| a.removed)
            .unwrap_or(false);

        if let Some(route) = self
            .gomoku_room_mgr_service
            .query_player_room(ask.player_id)
            .await
        {
            if route.in_room {
                let offline_ask = GomokuRoomPlayerOfflineAsk {
                    room_id: route.room_id,
                    player_id: ask.player_id,
                };
                Cluster::post_gomoku_room(route.room_node_id, move |mut c| async move {
                    c.player_offline(Cluster::request(offline_ask)).await
                });
            }
        }

        Ok(Response::new(CenterPlayerOfflineAnswer {
            ok: true,
            removed_from_gomoku_match,
        }))
    }

    async fn update_player_brief(
        &self,
        _request: Request<CenterUpdateBriefAsk>,
    ) -> Result<Response<CenterUpdateBriefAnswer>, Status> {
        Ok(Response::new(CenterUpdateBriefAnswer { ok: true }))
    }

    async fn join_gomoku_match(
        &self,
        request: Request<CenterJoinGomokuMatchAsk>,
    ) -> Result<Response<CenterJoinGomokuMatchAnswer>, Status> {
        let ans = self
            .gomoku_match_service
            .join_match(request.into_inner())
            .await
            .unwrap_or(CenterJoinGomokuMatchAnswer {
                code: ErrorCode::ErrServerBusy as i32,
                queue_size: 0,
            });
        Ok(Response::new(ans))
    }

    async fn cancel_gomoku_match(
        &self,
        request: Request<CenterCancelGomokuMatchAsk>,
    ) -> Result<Response<CenterCancelGomokuMatchAnswer>, Status> {
        let ask = request.into_inner();
        let ans = self
            .gomoku_match_service
            .cancel_match(ask.player_id)
            .await
            .unwrap_or(CenterCancelGomokuMatchAnswer {
                code: ErrorCode::ErrServerBusy as i32,
                removed: false,
            });
        Ok(Response::new(ans))
    }

    async fn gomoku_room_finished(
        &self,
        request: Request<CenterGomokuRoomFinishedAsk>,
    ) -> Result<Response<CenterGomokuRoomFinishedAnswer>, Status> {
        let ok = self
            .gomoku_room_mgr_service
            .finish_room(request.into_inner())
            .await;
        Ok(Response::new(CenterGomokuRoomFinishedAnswer { ok }))
    }

    async fn clean_expired_gomoku_replays(
        &self,
        request: Request<CenterCleanExpiredGomokuReplaysAsk>,
    ) -> Result<Response<CenterCleanExpiredGomokuReplaysAnswer>, Status> {
        let ask = request.into_inner();
        match self
            .gomoku_room_mgr_service
            .clean_expired_replays(ask.cutoff_millis)
            .await
        {
            Ok(deleted) => Ok(Response::new(CenterCleanExpiredGomokuReplaysAnswer {
                ok: true,
                deleted_count: deleted as i64,
            })),
            Err(err) => Err(Status::internal(format!("清理过期五子棋棋谱失败: {err}"))),
        }
    }
}
