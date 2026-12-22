use crate::modules::gomoku::actor::{GomokuRoomActorId, GomokuRoomActorState};
use async_trait::async_trait;
use common::actor::ActorManager;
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
pub struct GomokuRoomService;

impl GomokuRoomService {
    pub fn new() -> Self {
        Self
    }

    pub async fn create_room(&self, ask: GomokuRoomCreateAsk) -> Option<GomokuRoomCreateAnswer> {
        let id = GomokuRoomActorId(ask.room_id);
        ActorManager::global()
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(id, ask)
            .await
    }

    pub async fn player_reconnect(
        &self,
        ask: GomokuRoomPlayerReconnectAsk,
    ) -> Option<GomokuRoomPlayerReconnectAnswer> {
        let id = GomokuRoomActorId(ask.room_id);
        ActorManager::global()
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(id, ask)
            .await
    }

    pub async fn player_offline(
        &self,
        ask: GomokuRoomPlayerOfflineAsk,
    ) -> Option<GomokuRoomPlayerOfflineAnswer> {
        let id = GomokuRoomActorId(ask.room_id);
        ActorManager::global()
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(id, ask)
            .await
    }

    pub async fn gomoku_move(&self, ask: GomokuRoomMoveAsk) -> Option<GomokuRoomMoveAnswer> {
        let id = GomokuRoomActorId(ask.room_id);
        ActorManager::global()
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(id, ask)
            .await
    }

    pub async fn gomoku_resign(&self, ask: GomokuRoomResignAsk) -> Option<GomokuRoomResignAnswer> {
        let id = GomokuRoomActorId(ask.room_id);
        ActorManager::global()
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(id, ask)
            .await
    }

    pub async fn gomoku_draw_offer(
        &self,
        ask: GomokuRoomDrawOfferAsk,
    ) -> Option<GomokuRoomDrawOfferAnswer> {
        let id = GomokuRoomActorId(ask.room_id);
        ActorManager::global()
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(id, ask)
            .await
    }

    pub async fn gomoku_draw_respond(
        &self,
        ask: GomokuRoomDrawRespondAsk,
    ) -> Option<GomokuRoomDrawRespondAnswer> {
        let id = GomokuRoomActorId(ask.room_id);
        ActorManager::global()
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(id, ask)
            .await
    }

    pub async fn chat_history(
        &self,
        ask: GomokuRoomChatHistoryAsk,
    ) -> Option<GomokuRoomChatHistoryAnswer> {
        let id = GomokuRoomActorId(ask.room_id);
        ActorManager::global()
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(id, ask)
            .await
    }

    pub async fn chat_send(&self, ask: GomokuRoomChatSendAsk) -> Option<GomokuRoomChatSendAnswer> {
        let id = GomokuRoomActorId(ask.room_id);
        ActorManager::global()
            .call_proto::<GomokuRoomActorId, GomokuRoomActorState, _, _>(id, ask)
            .await
    }

    pub async fn shutdown_all_rooms(&self, reason: impl Into<String>) {
        ActorManager::global()
            .finalize_proto::<GomokuRoomActorId, GomokuRoomActorState, _>(GomokuRoomShutdownAsk {
                reason: reason.into(),
            })
            .await;
    }
}

impl Default for GomokuRoomService {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for GomokuRoomService {
    fn name(&self) -> &'static str {
        "GomokuRoomService"
    }
}
