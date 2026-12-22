use crate::client_message::player_request_handler::{
    ErasedAccountHandler, ErasedPlayerHandler, ErasedSessionHandler, TypedAccountAdapter,
    TypedPlayerAdapter, TypedSessionAdapter,
};
use crate::client_message::{
    AccountRequestHandler, PlayerRequestHandler, RequestStage, SessionRequestHandler,
};
use anyhow::Result;
use async_trait::async_trait;
use common::proto::proto::MsgId;
use common::proto::{ClientMsgProtocol, ClientRequest};
use common::service::{Service, ServiceOrder};
use std::collections::HashMap;
use std::sync::{Arc, RwLock};
use tracing::info;

enum HandlerSlot {
    Session(Arc<dyn ErasedSessionHandler>),
    Account(Arc<dyn ErasedAccountHandler>),
    Player(Arc<dyn ErasedPlayerHandler>),
}

/// 客户端请求路由注册表（泛型自动推导 MsgId 与解码 + 启动期强校验奇数 MsgId 零重复、零遗漏）
pub struct PlayerRequestRegistry {
    handlers: RwLock<HashMap<i32, HandlerSlot>>,
}

impl PlayerRequestRegistry {
    pub fn new() -> Self {
        Self {
            handlers: RwLock::new(HashMap::new()),
        }
    }

    fn check_odd_and_insert(&self, msg_id: MsgId, slot: HandlerSlot) {
        let raw = msg_id as i32;
        assert!(
            raw > 0 && raw % 2 == 1,
            "仅奇数请求 MsgId 允许注册客户端处理器，收到: {:?} ({})",
            msg_id,
            raw
        );
        let mut map = self.handlers.write().unwrap();
        assert!(
            !map.contains_key(&raw),
            "重复注册客户端消息处理器: {:?} ({})",
            msg_id,
            raw
        );
        map.insert(raw, slot);
    }

    pub fn register_session<Req, H>(&self, handler: Arc<H>)
    where
        Req: ClientRequest,
        H: SessionRequestHandler<Req>,
    {
        self.check_odd_and_insert(
            Req::MSG_ID,
            HandlerSlot::Session(Arc::new(TypedSessionAdapter::new(handler))),
        );
    }

    pub fn register_account<Req, H>(&self, handler: Arc<H>)
    where
        Req: ClientRequest,
        H: AccountRequestHandler<Req>,
    {
        self.check_odd_and_insert(
            Req::MSG_ID,
            HandlerSlot::Account(Arc::new(TypedAccountAdapter::new(handler))),
        );
    }

    pub fn register_player<Req, H>(&self, handler: Arc<H>)
    where
        Req: ClientRequest,
        H: PlayerRequestHandler<Req>,
    {
        self.check_odd_and_insert(
            Req::MSG_ID,
            HandlerSlot::Player(Arc::new(TypedPlayerAdapter::new(handler))),
        );
    }

    pub fn stage_of(&self, msg_id: i32) -> Option<RequestStage> {
        let map = self.handlers.read().unwrap();
        map.get(&msg_id).map(|s| match s {
            HandlerSlot::Session(_) => RequestStage::Session,
            HandlerSlot::Account(_) => RequestStage::Account,
            HandlerSlot::Player(_) => RequestStage::Player,
        })
    }

    pub fn get_session(&self, msg_id: i32) -> Option<Arc<dyn ErasedSessionHandler>> {
        let map = self.handlers.read().unwrap();
        match map.get(&msg_id) {
            Some(HandlerSlot::Session(h)) => Some(h.clone()),
            _ => None,
        }
    }

    pub fn get_account(&self, msg_id: i32) -> Option<Arc<dyn ErasedAccountHandler>> {
        let map = self.handlers.read().unwrap();
        match map.get(&msg_id) {
            Some(HandlerSlot::Account(h)) => Some(h.clone()),
            _ => None,
        }
    }

    pub fn get_player(&self, msg_id: i32) -> Option<Arc<dyn ErasedPlayerHandler>> {
        let map = self.handlers.read().unwrap();
        match map.get(&msg_id) {
            Some(HandlerSlot::Player(h)) => Some(h.clone()),
            _ => None,
        }
    }

    pub fn validate_completeness(&self) {
        let map = self.handlers.read().unwrap();
        let all_reqs = ClientMsgProtocol::all_request_msg_ids();
        let mut missing = Vec::new();
        for &req_id in all_reqs {
            if !map.contains_key(&(req_id as i32)) {
                missing.push(format!("{:?}({})", req_id, req_id as i32));
            }
        }
        assert!(
            missing.is_empty(),
            "Game 启动校验失败：存在未注册处理器的奇数 MsgId: [{}]",
            missing.join(", ")
        );
        info!(
            "PlayerRequestRegistry 启动期强校验通过：已完整注册 {} 个奇数请求处理器",
            map.len()
        );
    }
}

impl Default for PlayerRequestRegistry {
    fn default() -> Self {
        Self::new()
    }
}

#[async_trait]
impl Service for PlayerRequestRegistry {
    fn name(&self) -> &'static str {
        "PlayerRequestRegistry"
    }

    fn order(&self) -> ServiceOrder {
        ServiceOrder::Default
    }

    async fn on_init(&self) -> Result<()> {
        self.validate_completeness();
        Ok(())
    }
}
