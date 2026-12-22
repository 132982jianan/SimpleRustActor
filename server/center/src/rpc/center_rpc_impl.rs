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
    /// 处理玩家上线通知，查询并返回玩家当前所在的五子棋房间路由
    async fn player_online(
        &self,
        grpcRequest: Request<CenterPlayerOnlineAsk>,
    ) -> Result<Response<CenterPlayerOnlineAnswer>, Status> {
        // 1. 提取上线玩家 ID 并向房间总控查询当前活跃房间路由
        let playerOnlineAsk = grpcRequest.into_inner();
        let playerId = playerOnlineAsk
            .brief
            .map(|playerBrief| playerBrief.player_id)
            .unwrap_or(0);
        let roomRouteOption = self
            .gomoku_room_mgr_service
            .call_gomoku_room_mgr_actor_query_player(playerId)
            .await;
        // 2. 组装玩家是否在房及房间路由应答
        Ok(Response::new(match roomRouteOption {
            Some(roomRouteAnswer) => CenterPlayerOnlineAnswer {
                in_room: roomRouteAnswer.in_room,
                room_id: roomRouteAnswer.room_id,
                room_node_id: roomRouteAnswer.room_node_id,
            },
            None => CenterPlayerOnlineAnswer::default(),
        }))
    }

    /// 处理玩家离线通知，移出匹配队列并异步通知所在五子棋房间
    async fn player_offline(
        &self,
        grpcRequest: Request<CenterPlayerOfflineAsk>,
    ) -> Result<Response<CenterPlayerOfflineAnswer>, Status> {
        // 1. 取消玩家可能存在的五子棋匹配排队
        let playerOfflineAsk = grpcRequest.into_inner();
        let removedFromGomokuMatch = self
            .gomoku_match_service
            .call_gomoku_match_actor_cancel(playerOfflineAsk.player_id)
            .await
            .map(|cancelAnswer| cancelAnswer.removed)
            .unwrap_or(false);

        // 2. 若玩家正处于活跃房间，异步通知对应 Room 节点标记离线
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

        // 3. 返回离线处理结果与是否从匹配队列移出标志
        Ok(Response::new(CenterPlayerOfflineAnswer {
            ok: true,
            removed_from_gomoku_match: removedFromGomokuMatch,
        }))
    }

    /// 同步更新玩家基础摘要信息（当前为兼容空实现）
    async fn update_player_brief(
        &self,
        _grpcRequest: Request<CenterUpdateBriefAsk>,
    ) -> Result<Response<CenterUpdateBriefAnswer>, Status> {
        Ok(Response::new(CenterUpdateBriefAnswer { ok: true }))
    }

    /// 受理玩家加入五子棋匹配队列的 RPC 请求
    async fn join_gomoku_match(
        &self,
        grpcRequest: Request<CenterJoinGomokuMatchAsk>,
    ) -> Result<Response<CenterJoinGomokuMatchAnswer>, Status> {
        // 1. 转发加入匹配请求至 GomokuMatchService 并兜底服务繁忙响应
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

    /// 受理玩家取消五子棋匹配的 RPC 请求
    async fn cancel_gomoku_match(
        &self,
        grpcRequest: Request<CenterCancelGomokuMatchAsk>,
    ) -> Result<Response<CenterCancelGomokuMatchAnswer>, Status> {
        // 1. 提取玩家 ID 并调用 GomokuMatchService 取消匹配，兜底异常响应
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

    /// 受理五子棋房间终局上报并清理房间路由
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

    /// 受理手动触发清理过期五子棋棋谱的 RPC 请求
    async fn clean_expired_gomoku_replays(
        &self,
        grpcRequest: Request<CenterCleanExpiredGomokuReplaysAsk>,
    ) -> Result<Response<CenterCleanExpiredGomokuReplaysAnswer>, Status> {
        // 1. 调用 GomokuRoomMgrService 清理过期棋谱并转换 RPC 响应或错误状态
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
