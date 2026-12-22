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

/// 强类型 Session 阶段客户端请求处理器（自动根据 `Req: ClientRequest` 推导 MsgId 并解码）
#[async_trait]
pub trait SessionRequestHandler<Req: ClientRequest>: Send + Sync + 'static {
    async fn handle_request(&self, actor: &mut SessionActor, req: Req);
}

/// 强类型 Account 阶段客户端请求处理器（自动根据 `Req: ClientRequest` 推导 MsgId 并解码）
#[async_trait]
pub trait AccountRequestHandler<Req: ClientRequest>: Send + Sync + 'static {
    async fn handle_request(&self, actor: &mut AccountActor, session_id: i64, req: Req);
}

/// 强类型 Player 阶段客户端请求处理器（自动根据 `Req: ClientRequest` 推导 MsgId 并解码，签名仅 `(actor, req)`）
#[async_trait]
pub trait PlayerRequestHandler<Req: ClientRequest>: Send + Sync + 'static {
    async fn handle_request(&self, actor: &mut PlayerActor, req: Req);
}

/// 内部擦除类型分发接口（由 PlayerRequestRegistry 自动适配，业务 Handler 无需感知）
#[async_trait]
pub trait ErasedSessionHandler: Send + Sync + 'static {
    async fn dispatch(&self, actor: &mut SessionActor, body: &[u8]);
}

#[async_trait]
pub trait ErasedAccountHandler: Send + Sync + 'static {
    async fn dispatch(&self, actor: &mut AccountActor, session_id: i64, body: &[u8]);
}

#[async_trait]
pub trait ErasedPlayerHandler: Send + Sync + 'static {
    async fn dispatch(&self, actor: &mut PlayerActor, body: &[u8]);
}

pub(crate) struct TypedSessionAdapter<Req: ClientRequest, H: SessionRequestHandler<Req>> {
    inner: Arc<H>,
    _marker: PhantomData<Req>,
}

impl<Req: ClientRequest, H: SessionRequestHandler<Req>> TypedSessionAdapter<Req, H> {
    pub(crate) fn new(inner: Arc<H>) -> Self {
        Self {
            inner,
            _marker: PhantomData,
        }
    }
}

#[async_trait]
impl<Req: ClientRequest, H: SessionRequestHandler<Req>> ErasedSessionHandler
    for TypedSessionAdapter<Req, H>
{
    async fn dispatch(&self, actor: &mut SessionActor, body: &[u8]) {
        match Req::decode(body) {
            Ok(req) => self.inner.handle_request(actor, req).await,
            Err(err) => warn!("解码 Session 请求 {:?} 失败: {:?}", Req::MSG_ID, err),
        }
    }
}

pub(crate) struct TypedAccountAdapter<Req: ClientRequest, H: AccountRequestHandler<Req>> {
    inner: Arc<H>,
    _marker: PhantomData<Req>,
}

impl<Req: ClientRequest, H: AccountRequestHandler<Req>> TypedAccountAdapter<Req, H> {
    pub(crate) fn new(inner: Arc<H>) -> Self {
        Self {
            inner,
            _marker: PhantomData,
        }
    }
}

#[async_trait]
impl<Req: ClientRequest, H: AccountRequestHandler<Req>> ErasedAccountHandler
    for TypedAccountAdapter<Req, H>
{
    async fn dispatch(&self, actor: &mut AccountActor, session_id: i64, body: &[u8]) {
        match Req::decode(body) {
            Ok(req) => self.inner.handle_request(actor, session_id, req).await,
            Err(err) => warn!("解码 Account 请求 {:?} 失败: {:?}", Req::MSG_ID, err),
        }
    }
}

pub(crate) struct TypedPlayerAdapter<Req: ClientRequest, H: PlayerRequestHandler<Req>> {
    inner: Arc<H>,
    _marker: PhantomData<Req>,
}

impl<Req: ClientRequest, H: PlayerRequestHandler<Req>> TypedPlayerAdapter<Req, H> {
    pub(crate) fn new(inner: Arc<H>) -> Self {
        Self {
            inner,
            _marker: PhantomData,
        }
    }
}

#[async_trait]
impl<Req: ClientRequest, H: PlayerRequestHandler<Req>> ErasedPlayerHandler
    for TypedPlayerAdapter<Req, H>
{
    async fn dispatch(&self, actor: &mut PlayerActor, body: &[u8]) {
        match Req::decode(body) {
            Ok(req) => self.inner.handle_request(actor, req).await,
            Err(err) => warn!("解码 Player 请求 {:?} 失败: {:?}", Req::MSG_ID, err),
        }
    }
}
