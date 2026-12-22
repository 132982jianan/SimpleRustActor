use crate::modules::gomoku::actor::{GomokuRoomActorId, GomokuRoomActorState};
use async_trait::async_trait;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::proto::rpc::{
    GomokuRoomChatHistoryAnswer, GomokuRoomChatHistoryAsk, GomokuRoomChatSendAnswer,
    GomokuRoomChatSendAsk, GomokuRoomCreateAnswer, GomokuRoomCreateAsk,
    GomokuRoomDrawOfferAnswer, GomokuRoomDrawOfferAsk, GomokuRoomDrawRespondAnswer,
    GomokuRoomDrawRespondAsk, GomokuRoomMoveAnswer, GomokuRoomMoveAsk,
    GomokuRoomPlayerOfflineAnswer, GomokuRoomPlayerOfflineAsk, GomokuRoomPlayerReconnectAnswer,
    GomokuRoomPlayerReconnectAsk, GomokuRoomResignAnswer, GomokuRoomResignAsk,
    GomokuRoomShutdownAsk,
};
use common::service::Service;

/// 五子棋纯内存对局房间领域服务（对外唯一入口）
#[derive(Default, Injectable)]
pub struct GomokuRoomService {
    // 组合式 Actor 管理器：向指定 roomId 的 GomokuRoomActor 派发建房、落子、重连、离线、聊天与停服消息
    #[inject]
    actor_manager: Inject<ActorManager>,
}

impl GomokuRoomService {

    /// 调用 GomokuRoomActor 创建五子棋对局房间
    pub async fn call_gomoku_room_actor_create(
        &self,
        gomokuRoomCreateAsk: GomokuRoomCreateAsk,
    ) -> Option<GomokuRoomCreateAnswer> {
        let gomokuRoomActorId = GomokuRoomActorId::new(gomokuRoomCreateAsk.room_id);
        self.actor_manager
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(
                gomokuRoomActorId,
                gomokuRoomCreateAsk,
            )
            .await
    }

    /// 调用 GomokuRoomActor 恢复断线玩家状态并下发房间快照
    pub async fn call_gomoku_room_actor_player_reconnect(
        &self,
        gomokuRoomPlayerReconnectAsk: GomokuRoomPlayerReconnectAsk,
    ) -> Option<GomokuRoomPlayerReconnectAnswer> {
        let gomokuRoomActorId = GomokuRoomActorId::new(gomokuRoomPlayerReconnectAsk.room_id);
        self.actor_manager
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(
                gomokuRoomActorId,
                gomokuRoomPlayerReconnectAsk,
            )
            .await
    }

    /// 调用 GomokuRoomActor 标记玩家离线并通知对手
    pub async fn call_gomoku_room_actor_player_offline(
        &self,
        gomokuRoomPlayerOfflineAsk: GomokuRoomPlayerOfflineAsk,
    ) -> Option<GomokuRoomPlayerOfflineAnswer> {
        let gomokuRoomActorId = GomokuRoomActorId::new(gomokuRoomPlayerOfflineAsk.room_id);
        self.actor_manager
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(
                gomokuRoomActorId,
                gomokuRoomPlayerOfflineAsk,
            )
            .await
    }

    /// 调用 GomokuRoomActor 执行玩家落子
    pub async fn call_gomoku_room_actor_move(
        &self,
        gomokuRoomMoveAsk: GomokuRoomMoveAsk,
    ) -> Option<GomokuRoomMoveAnswer> {
        let gomokuRoomActorId = GomokuRoomActorId::new(gomokuRoomMoveAsk.room_id);
        self.actor_manager
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(
                gomokuRoomActorId,
                gomokuRoomMoveAsk,
            )
            .await
    }

    /// 调用 GomokuRoomActor 执行玩家认输
    pub async fn call_gomoku_room_actor_resign(
        &self,
        gomokuRoomResignAsk: GomokuRoomResignAsk,
    ) -> Option<GomokuRoomResignAnswer> {
        let gomokuRoomActorId = GomokuRoomActorId::new(gomokuRoomResignAsk.room_id);
        self.actor_manager
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(
                gomokuRoomActorId,
                gomokuRoomResignAsk,
            )
            .await
    }

    /// 调用 GomokuRoomActor 发起求和
    pub async fn call_gomoku_room_actor_draw_offer(
        &self,
        gomokuRoomDrawOfferAsk: GomokuRoomDrawOfferAsk,
    ) -> Option<GomokuRoomDrawOfferAnswer> {
        let gomokuRoomActorId = GomokuRoomActorId::new(gomokuRoomDrawOfferAsk.room_id);
        self.actor_manager
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(
                gomokuRoomActorId,
                gomokuRoomDrawOfferAsk,
            )
            .await
    }

    /// 调用 GomokuRoomActor 回应求和
    pub async fn call_gomoku_room_actor_draw_respond(
        &self,
        gomokuRoomDrawRespondAsk: GomokuRoomDrawRespondAsk,
    ) -> Option<GomokuRoomDrawRespondAnswer> {
        let gomokuRoomActorId = GomokuRoomActorId::new(gomokuRoomDrawRespondAsk.room_id);
        self.actor_manager
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(
                gomokuRoomActorId,
                gomokuRoomDrawRespondAsk,
            )
            .await
    }

    /// 调用 GomokuRoomActor 查询房间聊天历史
    pub async fn call_gomoku_room_actor_chat_history(
        &self,
        gomokuRoomChatHistoryAsk: GomokuRoomChatHistoryAsk,
    ) -> Option<GomokuRoomChatHistoryAnswer> {
        let gomokuRoomActorId = GomokuRoomActorId::new(gomokuRoomChatHistoryAsk.room_id);
        self.actor_manager
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(
                gomokuRoomActorId,
                gomokuRoomChatHistoryAsk,
            )
            .await
    }

    /// 调用 GomokuRoomActor 发送房间聊天消息
    pub async fn call_gomoku_room_actor_chat_send(
        &self,
        gomokuRoomChatSendAsk: GomokuRoomChatSendAsk,
    ) -> Option<GomokuRoomChatSendAnswer> {
        let gomokuRoomActorId = GomokuRoomActorId::new(gomokuRoomChatSendAsk.room_id);
        self.actor_manager
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(
                gomokuRoomActorId,
                gomokuRoomChatSendAsk,
            )
            .await
    }

    /// 停服时优雅关闭本节点全部 GomokuRoomActor
    pub async fn call_all_gomoku_room_actor_shutdown(&self, shutdownReason: impl Into<String>) {
        self.actor_manager
            .finalize_proto::<GomokuRoomActorId, GomokuRoomActorState, _>(GomokuRoomShutdownAsk {
                reason: shutdownReason.into(),
            })
            .await;
    }
}

#[async_trait]
impl Service for GomokuRoomService {}
