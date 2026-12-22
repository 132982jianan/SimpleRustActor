use crate::modules::account::actor::AccountActor;
use crate::modules::player::actor::PlayerActor;
use crate::modules::session::actor::SessionActor;
use async_trait::async_trait;
use common::proto::ClientRequest;
use std::marker::PhantomData;
use std::sync::Arc;
use tracing::warn;

/// 客户端上行消息处理三阶段（Session -> Account -> Player）
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum RequestStage {
    Session,
    Account,
    Player,
}

/// 强类型 Session 阶段客户端请求处理器（自动根据 `Request: ClientRequest` 推导 MsgId 并解码）
#[async_trait]
pub trait SessionRequestHandler<Request: ClientRequest>: Send + Sync + 'static {
    async fn handle_request(&self, sessionActor: &mut SessionActor, request: Request);
}

/// 强类型 Account 阶段客户端请求处理器（自动根据 `Request: ClientRequest` 推导 MsgId 并解码）
#[async_trait]
pub trait AccountRequestHandler<Request: ClientRequest>: Send + Sync + 'static {
    async fn handle_request(&self, accountActor: &mut AccountActor, request: Request);
}

/// 强类型 Player 阶段客户端请求处理器（自动根据 `Request: ClientRequest` 推导 MsgId 并解码）
#[async_trait]
pub trait PlayerRequestHandler<Request: ClientRequest>: Send + Sync + 'static {
    async fn handle_request(&self, playerActor: &mut PlayerActor, request: Request);
}

/// 内部擦除类型分发接口（由 PlayerRequestRegistry 自动适配，业务 Handler 无需感知）
#[async_trait]
pub trait ErasedSessionHandler: Send + Sync + 'static {
    async fn dispatch(&self, sessionActor: &mut SessionActor, bodyBytes: &[u8]) -> bool;
}

#[async_trait]
pub trait ErasedAccountHandler: Send + Sync + 'static {
    async fn dispatch(&self, accountActor: &mut AccountActor, bodyBytes: &[u8]) -> bool;
}

#[async_trait]
pub trait ErasedPlayerHandler: Send + Sync + 'static {
    async fn dispatch(&self, playerActor: &mut PlayerActor, bodyBytes: &[u8]) -> bool;
}

pub(crate) struct TypedSessionAdapter<
    Request: ClientRequest,
    Handler: SessionRequestHandler<Request>,
> {
    inner: Arc<Handler>,
    _marker: PhantomData<Request>,
}

impl<Request: ClientRequest, Handler: SessionRequestHandler<Request>>
    TypedSessionAdapter<Request, Handler>
{
    pub(crate) fn new(innerHandler: Arc<Handler>) -> Self {
        Self {
            inner: innerHandler,
            _marker: PhantomData,
        }
    }
}

#[async_trait]
impl<Request: ClientRequest, Handler: SessionRequestHandler<Request>> ErasedSessionHandler
    for TypedSessionAdapter<Request, Handler>
{
    async fn dispatch(&self, sessionActor: &mut SessionActor, bodyBytes: &[u8]) -> bool {
        match Request::decode(bodyBytes) {
            Ok(decodedRequest) => {
                self.inner.handle_request(sessionActor, decodedRequest).await;
                true
            }
            Err(decodeError) => {
                warn!("解码 Session 请求 {:?} 失败: {:?}", Request::MSG_ID, decodeError);
                false
            }
        }
    }
}

pub(crate) struct TypedAccountAdapter<
    Request: ClientRequest,
    Handler: AccountRequestHandler<Request>,
> {
    inner: Arc<Handler>,
    _marker: PhantomData<Request>,
}

impl<Request: ClientRequest, Handler: AccountRequestHandler<Request>>
    TypedAccountAdapter<Request, Handler>
{
    pub(crate) fn new(innerHandler: Arc<Handler>) -> Self {
        Self {
            inner: innerHandler,
            _marker: PhantomData,
        }
    }
}

#[async_trait]
impl<Request: ClientRequest, Handler: AccountRequestHandler<Request>> ErasedAccountHandler
    for TypedAccountAdapter<Request, Handler>
{
    async fn dispatch(&self, accountActor: &mut AccountActor, bodyBytes: &[u8]) -> bool {
        match Request::decode(bodyBytes) {
            Ok(decodedRequest) => {
                self.inner.handle_request(accountActor, decodedRequest).await;
                true
            }
            Err(decodeError) => {
                warn!("解码 Account 请求 {:?} 失败: {:?}", Request::MSG_ID, decodeError);
                false
            }
        }
    }
}

pub(crate) struct TypedPlayerAdapter<
    Request: ClientRequest,
    Handler: PlayerRequestHandler<Request>,
> {
    inner: Arc<Handler>,
    _marker: PhantomData<Request>,
}

impl<Request: ClientRequest, Handler: PlayerRequestHandler<Request>>
    TypedPlayerAdapter<Request, Handler>
{
    pub(crate) fn new(innerHandler: Arc<Handler>) -> Self {
        Self {
            inner: innerHandler,
            _marker: PhantomData,
        }
    }
}

#[async_trait]
impl<Request: ClientRequest, Handler: PlayerRequestHandler<Request>> ErasedPlayerHandler
    for TypedPlayerAdapter<Request, Handler>
{
    async fn dispatch(&self, playerActor: &mut PlayerActor, bodyBytes: &[u8]) -> bool {
        match Request::decode(bodyBytes) {
            Ok(decodedRequest) => {
                self.inner.handle_request(playerActor, decodedRequest).await;
                true
            }
            Err(decodeError) => {
                warn!("解码 Player 请求 {:?} 失败: {:?}", Request::MSG_ID, decodeError);
                false
            }
        }
    }
}
