use crate::client_message::player_request_handler::{
    ErasedAccountHandler, ErasedPlayerHandler, ErasedSessionHandler, TypedAccountAdapter,
    TypedPlayerAdapter, TypedSessionAdapter,
};
use crate::client_message::{
    AccountRequestHandler, PlayerRequestHandler, RequestStage, SessionRequestHandler,
};
use anyhow::Result;
use async_trait::async_trait;
use common::di::{Container, Injectable};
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

    fn check_odd_and_insert(&self, messageId: MsgId, handlerSlot: HandlerSlot) {
        let rawMessageId = messageId as i32;
        assert!(
            rawMessageId > 0 && rawMessageId % 2 == 1,
            "仅奇数请求 MsgId 允许注册客户端处理器，收到: {:?} ({})",
            messageId,
            rawMessageId
        );
        let mut handlerMap = self.handlers.write().unwrap();
        assert!(
            !handlerMap.contains_key(&rawMessageId),
            "重复注册客户端消息处理器: {:?} ({})",
            messageId,
            rawMessageId
        );
        handlerMap.insert(rawMessageId, handlerSlot);
    }

    pub fn register_session<Request, Handler>(&self, handler: Arc<Handler>)
    where
        Request: ClientRequest,
        Handler: SessionRequestHandler<Request>,
    {
        self.check_odd_and_insert(
            Request::MSG_ID,
            HandlerSlot::Session(Arc::new(TypedSessionAdapter::new(handler))),
        );
    }

    pub fn register_account<Request, Handler>(&self, handler: Arc<Handler>)
    where
        Request: ClientRequest,
        Handler: AccountRequestHandler<Request>,
    {
        self.check_odd_and_insert(
            Request::MSG_ID,
            HandlerSlot::Account(Arc::new(TypedAccountAdapter::new(handler))),
        );
    }

    pub fn register_player<Request, Handler>(&self, handler: Arc<Handler>)
    where
        Request: ClientRequest,
        Handler: PlayerRequestHandler<Request>,
    {
        self.check_odd_and_insert(
            Request::MSG_ID,
            HandlerSlot::Player(Arc::new(TypedPlayerAdapter::new(handler))),
        );
    }

    /// 供启动类 game_start.rs 统一调用：将 Session 阶段处理器纳入 DI 容器注入并绑定路由
    pub fn bind_session<Request, Handler>(&self, container: &Container, handler: Arc<Handler>)
    where
        Request: ClientRequest,
        Handler: SessionRequestHandler<Request> + Injectable,
    {
        container.provide(handler.clone());
        self.register_session(handler);
    }

    /// 供启动类 game_start.rs 统一调用：将 Account 阶段处理器纳入 DI 容器注入并绑定路由
    pub fn bind_account<Request, Handler>(&self, container: &Container, handler: Arc<Handler>)
    where
        Request: ClientRequest,
        Handler: AccountRequestHandler<Request> + Injectable,
    {
        container.provide(handler.clone());
        self.register_account(handler);
    }

    /// 供启动类 game_start.rs 统一调用：将 Player 阶段处理器纳入 DI 容器注入并绑定路由
    pub fn bind_player<Request, Handler>(&self, container: &Container, handler: Arc<Handler>)
    where
        Request: ClientRequest,
        Handler: PlayerRequestHandler<Request> + Injectable,
    {
        container.provide(handler.clone());
        self.register_player(handler);
    }

    pub fn stage_of(&self, messageId: i32) -> Option<RequestStage> {
        let handlerMap = self.handlers.read().unwrap();
        handlerMap.get(&messageId).map(|handlerSlot| match handlerSlot {
            HandlerSlot::Session(_) => RequestStage::Session,
            HandlerSlot::Account(_) => RequestStage::Account,
            HandlerSlot::Player(_) => RequestStage::Player,
        })
    }

    pub fn get_session(&self, messageId: i32) -> Option<Arc<dyn ErasedSessionHandler>> {
        let handlerMap = self.handlers.read().unwrap();
        match handlerMap.get(&messageId) {
            Some(HandlerSlot::Session(sessionHandler)) => Some(sessionHandler.clone()),
            _ => None,
        }
    }

    pub fn get_account(&self, messageId: i32) -> Option<Arc<dyn ErasedAccountHandler>> {
        let handlerMap = self.handlers.read().unwrap();
        match handlerMap.get(&messageId) {
            Some(HandlerSlot::Account(accountHandler)) => Some(accountHandler.clone()),
            _ => None,
        }
    }

    pub fn get_player(&self, messageId: i32) -> Option<Arc<dyn ErasedPlayerHandler>> {
        let handlerMap = self.handlers.read().unwrap();
        match handlerMap.get(&messageId) {
            Some(HandlerSlot::Player(playerHandler)) => Some(playerHandler.clone()),
            _ => None,
        }
    }

    pub fn validate_completeness(&self) {
        let handlerMap = self.handlers.read().unwrap();
        let allRequestMessageIds = ClientMsgProtocol::all_request_msg_ids();
        let mut missingMessageIds = Vec::new();
        for &requestMessageId in allRequestMessageIds {
            if !handlerMap.contains_key(&(requestMessageId as i32)) {
                missingMessageIds.push(format!("{:?}({})", requestMessageId, requestMessageId as i32));
            }
        }
        assert!(
            missingMessageIds.is_empty(),
            "Game 启动校验失败：存在未注册处理器的奇数 MsgId: [{}]",
            missingMessageIds.join(", ")
        );
        info!(
            "PlayerRequestRegistry 启动期强校验通过：已完整注册 {} 个奇数请求处理器",
            handlerMap.len()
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
