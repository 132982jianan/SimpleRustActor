use crate::actor::{ActorContext, ActorError, ActorId, ActorState};
use crate::context::NodeContext;
use crate::log::{current_origin, scope_origin, MsgLog};
use dashmap::mapref::entry::Entry;
use dashmap::DashMap;
use prost::Message;
use std::any::{Any, TypeId};
use std::future::Future;
use std::pin::Pin;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::Instant;
use tokio::runtime::Handle;
use tokio::sync::{mpsc, oneshot, Mutex};
use tokio::task::JoinHandle;
use tracing::{error, warn};

pub type BoxAny = Box<dyn Any + Send>;
pub type ActorFuture<'a, Answer> =
    Pin<Box<dyn Future<Output = Result<Answer, String>> + Send + 'a>>;
pub type BoxHandlerFuture<'a> =
    Pin<Box<dyn Future<Output = Result<BoxAny, String>> + Send + 'a>>;

pub type HandlerFn<Id, S> = Arc<
    dyn for<'a> Fn(&'a mut ActorContext<Id, S>, BoxAny, bool) -> BoxHandlerFuture<'a>
        + Send
        + Sync,
>;

struct RegisteredHandler<Id: ActorId, S: ActorState> {
    spawn: bool,
    request: bool,
    ask_name: &'static str,
    handler: HandlerFn<Id, S>,
}

struct Envelope {
    ask_type: TypeId,
    ask_name: &'static str,
    payload: BoxAny,
    spawning: bool,
    reply_sender: Option<oneshot::Sender<Result<BoxAny, ActorError>>>,
}

struct ActorHandle {
    mailbox_sender: mpsc::UnboundedSender<Envelope>,
    join_handle_slot: Arc<Mutex<Option<JoinHandle<()>>>>,
}

/// 同类 Actor 实例注册表与消息分发器（基于 DashMap + 独立 Tokio 任务邮箱，绑定业务 Runtime 与 gRPC Runtime 隔离）
pub struct ActorGroup<Id: ActorId, S: ActorState> {
    actors: DashMap<Id, ActorHandle>,
    handlers: DashMap<TypeId, RegisteredHandler<Id, S>>,
    shutting_down: AtomicBool,
    runtime_handle: Option<Handle>,
}

fn short_type_name<T: 'static>() -> &'static str {
    let fullTypeName = std::any::type_name::<T>();
    fullTypeName.rsplit("::").next().unwrap_or(fullTypeName)
}

fn assert_proto_naming<Ask: 'static, Answer: 'static>() -> &'static str {
    let askTypeName = short_type_name::<Ask>();
    let answerTypeName = short_type_name::<Answer>();
    assert!(
        askTypeName.ends_with("Ask"),
        "Actor 请求消息类型必须以 Ask 结尾，实际: {askTypeName}"
    );
    assert!(
        answerTypeName.ends_with("Answer"),
        "Actor 响应消息类型必须以 Answer 结尾，实际: {answerTypeName}"
    );
    askTypeName
}

impl<Id: ActorId, S: ActorState> ActorGroup<Id, S> {
    pub fn new() -> Arc<Self> {
        Arc::new(Self {
            actors: DashMap::new(),
            handlers: DashMap::new(),
            shutting_down: AtomicBool::new(false),
            runtime_handle: Handle::try_current().ok(),
        })
    }

    pub fn register_handler<Ask, Answer, F>(&self, allowSpawn: bool, allowRequest: bool, handlerFunction: F)
    where
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
        F: for<'a> Fn(&'a mut ActorContext<Id, S>, Ask, bool) -> ActorFuture<'a, Answer>
            + Send
            + Sync
            + 'static,
    {
        let askTypeName = assert_proto_naming::<Ask, Answer>();
        let askTypeId = TypeId::of::<Ask>();
        if self.handlers.contains_key(&askTypeId) {
            panic!(
                "Actor {} 重复注册消息处理器: {}",
                Id::actor_type_name(),
                askTypeName
            );
        }
        let sharedHandler = Arc::new(handlerFunction);
        let erasedHandler: HandlerFn<Id, S> = Arc::new(move |actorContext, payload, spawning| {
            let askMessage = *payload
                .downcast::<Ask>()
                .expect("Actor 消息类型转换失败");
            let handlerClone = sharedHandler.clone();
            Box::pin(async move {
                let answerMessage = handlerClone(actorContext, askMessage, spawning).await?;
                Ok(Box::new(answerMessage) as BoxAny)
            })
        });
        self.handlers.insert(
            askTypeId,
            RegisteredHandler {
                spawn: allowSpawn,
                request: allowRequest,
                ask_name: askTypeName,
                handler: erasedHandler,
            },
        );
    }

    fn actor_origin(actorId: &Id) -> String {
        format!("{}.{}", NodeContext::process_name(), actorId)
    }

    fn dispatch_envelope(
        self: &Arc<Self>,
        actorId: Id,
        askTypeId: TypeId,
        payload: BoxAny,
        initialState: Option<S>,
        replySender: Option<oneshot::Sender<Result<BoxAny, ActorError>>>,
    ) -> Result<(), ActorError> {
        let registeredHandler = self
            .handlers
            .get(&askTypeId)
            .ok_or_else(|| ActorError::HandlerNotFound(format!("{askTypeId:?}")))?;
        let canSpawn = registeredHandler.spawn;
        let canRequest = registeredHandler.request;
        let askTypeName = registeredHandler.ask_name;
        drop(registeredHandler);

        if initialState.is_some() && !(canSpawn && !canRequest) {
            return Err(ActorError::InitialStateNotAllowed);
        }

        let (mut envelopePayload, mut envelopeReplySender) = (payload, replySender);

        if let Some(existingActor) = self.actors.get(&actorId) {
            if !canRequest {
                return Err(ActorError::AlreadyExists);
            }
            let envelope = Envelope {
                ask_type: askTypeId,
                ask_name: askTypeName,
                payload: envelopePayload,
                spawning: false,
                reply_sender: envelopeReplySender,
            };
            match existingActor.mailbox_sender.send(envelope) {
                Ok(()) => return Ok(()),
                Err(sendError) => {
                    envelopePayload = sendError.0.payload;
                    envelopeReplySender = sendError.0.reply_sender;
                }
            }
            drop(existingActor);
            if !canSpawn {
                return Err(ActorError::NotFound);
            }
        } else if !canSpawn {
            return Err(ActorError::NotFound);
        }

        if self.shutting_down.load(Ordering::Acquire) {
            return Err(ActorError::ShuttingDown);
        }

        match self.actors.entry(actorId.clone()) {
            Entry::Occupied(occupiedEntry) => {
                if !canRequest {
                    return Err(ActorError::AlreadyExists);
                }
                let envelope = Envelope {
                    ask_type: askTypeId,
                    ask_name: askTypeName,
                    payload: envelopePayload,
                    spawning: false,
                    reply_sender: envelopeReplySender,
                };
                occupiedEntry
                    .get()
                    .mailbox_sender
                    .send(envelope)
                    .map_err(|_| ActorError::NotFound)?;
                Ok(())
            }
            Entry::Vacant(vacantEntry) => {
                let (mailboxSender, mailboxReceiver) = mpsc::unbounded_channel::<Envelope>();
                let envelope = Envelope {
                    ask_type: askTypeId,
                    ask_name: askTypeName,
                    payload: envelopePayload,
                    spawning: true,
                    reply_sender: envelopeReplySender,
                };
                let _ = mailboxSender.send(envelope);

                let joinHandleSlot: Arc<Mutex<Option<JoinHandle<()>>>> =
                    Arc::new(Mutex::new(None));
                vacantEntry.insert(ActorHandle {
                    mailbox_sender: mailboxSender,
                    join_handle_slot: joinHandleSlot.clone(),
                });

                let actorGroup = self.clone();
                let spawnedActorId = actorId.clone();
                let spawnFuture = async move {
                    actorGroup
                        .run_actor_loop(spawnedActorId, initialState, mailboxReceiver)
                        .await;
                };
                let taskHandle = match &self.runtime_handle {
                    Some(businessRuntimeHandle) => businessRuntimeHandle.spawn(spawnFuture),
                    None => tokio::spawn(spawnFuture),
                };
                if let Ok(mut slotGuard) = joinHandleSlot.try_lock() {
                    *slotGuard = Some(taskHandle);
                }
                Ok(())
            }
        }
    }

    async fn run_actor_loop(
        self: Arc<Self>,
        actorId: Id,
        initialState: Option<S>,
        mut mailboxReceiver: mpsc::UnboundedReceiver<Envelope>,
    ) {
        let callOrigin = Self::actor_origin(&actorId);
        let mut actorContext = ActorContext::new(actorId.clone(), initialState);

        let groupReference = self.clone();
        scope_origin(callOrigin.clone(), async move {
            while let Some(envelope) = mailboxReceiver.recv().await {
                let startInstant = Instant::now();
                let handlerOption = groupReference
                    .handlers
                    .get(&envelope.ask_type)
                    .map(|registered| registered.handler.clone());
                let Some(handlerFunction) = handlerOption else {
                    if let Some(replySender) = envelope.reply_sender {
                        let _ = replySender.send(Err(ActorError::HandlerNotFound(
                            envelope.ask_name.to_string(),
                        )));
                    }
                    continue;
                };

                let handleResult =
                    handlerFunction(&mut actorContext, envelope.payload, envelope.spawning).await;
                let costMillis = startInstant.elapsed().as_millis();
                match handleResult {
                    Ok(answerPayload) => {
                        if costMillis >= 50 {
                            MsgLog::actor(&callOrigin, envelope.ask_name, costMillis, true);
                        }
                        if let Some(replySender) = envelope.reply_sender {
                            let _ = replySender.send(Ok(answerPayload));
                        }
                    }
                    Err(errorMessage) => {
                        MsgLog::actor(&callOrigin, envelope.ask_name, costMillis, false);
                        if let Some(replySender) = envelope.reply_sender {
                            let _ = replySender.send(Err(ActorError::HandlerFailed(errorMessage)));
                        } else {
                            error!(
                                "Actor {} 处理 post {} 失败: {}",
                                callOrigin, envelope.ask_name, errorMessage
                            );
                        }
                    }
                }

                if actorContext.is_closing() {
                    break;
                }
            }

            groupReference.actors.remove(&actorId);
            mailboxReceiver.close();
            while let Some(pendingEnvelope) = mailboxReceiver.recv().await {
                if let Some(replySender) = pendingEnvelope.reply_sender {
                    let _ = replySender.send(Err(ActorError::NotFound));
                }
            }

            for closeHook in actorContext.drain_close_hooks() {
                closeHook().await;
            }
        })
        .await;
    }

    pub async fn call_proto<Ask, Answer>(
        self: &Arc<Self>,
        actorId: Id,
        askMessage: Ask,
        initialState: Option<S>,
    ) -> Option<Answer>
    where
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
    {
        let targetOrigin = Self::actor_origin(&actorId);
        if current_origin() == targetOrigin {
            error!(
                "检测到 Actor 自调用死锁风险，已拦截 call_proto: {} -> {}",
                targetOrigin,
                short_type_name::<Ask>()
            );
            return None;
        }
        let (replySender, replyReceiver) = oneshot::channel();
        if let Err(dispatchError) = self.dispatch_envelope(
            actorId,
            TypeId::of::<Ask>(),
            Box::new(askMessage),
            initialState,
            Some(replySender),
        ) {
            match dispatchError {
                ActorError::NotFound | ActorError::ShuttingDown | ActorError::AlreadyExists => {}
                otherError => warn!("call_proto 派发失败 ({}): {}", targetOrigin, otherError),
            }
            return None;
        }
        match replyReceiver.await {
            Ok(Ok(boxedAnswer)) => boxedAnswer
                .downcast::<Answer>()
                .ok()
                .map(|answerBox| *answerBox),
            Ok(Err(actorError)) => {
                match actorError {
                    ActorError::NotFound => {}
                    otherError => warn!("call_proto 返回错误 ({}): {}", targetOrigin, otherError),
                }
                None
            }
            Err(_) => None,
        }
    }

    pub fn post_proto<Ask>(
        self: &Arc<Self>,
        actorId: Id,
        askMessage: Ask,
        initialState: Option<S>,
    ) where
        Ask: Message + Default + 'static,
    {
        if let Err(dispatchError) = self.dispatch_envelope(
            actorId.clone(),
            TypeId::of::<Ask>(),
            Box::new(askMessage),
            initialState,
            None,
        ) {
            match dispatchError {
                ActorError::NotFound | ActorError::ShuttingDown => {}
                otherError => warn!(
                    "post_proto 派发失败 ({}): {}",
                    Self::actor_origin(&actorId),
                    otherError
                ),
            }
        }
    }

    pub fn broadcast_proto<Ask>(self: &Arc<Self>, askMessage: Ask)
    where
        Ask: Message + Clone + Default + 'static,
    {
        let actorIds: Vec<Id> = self
            .actors
            .iter()
            .map(|entry| entry.key().clone())
            .collect();
        for actorId in actorIds {
            self.post_proto(actorId, askMessage.clone(), None);
        }
    }

    pub async fn finalize_proto<Ask>(self: &Arc<Self>, askMessage: Ask)
    where
        Ask: Message + Clone + Default + 'static,
    {
        self.shutting_down.store(true, Ordering::Release);
        let actorHandles: Vec<(Id, Arc<Mutex<Option<JoinHandle<()>>>>)> = self
            .actors
            .iter()
            .map(|entry| (entry.key().clone(), entry.value().join_handle_slot.clone()))
            .collect();

        for (actorId, _) in &actorHandles {
            if let Some(actorEntry) = self.actors.get(actorId) {
                let askTypeName = short_type_name::<Ask>();
                let _ = actorEntry.mailbox_sender.send(Envelope {
                    ask_type: TypeId::of::<Ask>(),
                    ask_name: askTypeName,
                    payload: Box::new(askMessage.clone()),
                    spawning: false,
                    reply_sender: None,
                });
            }
        }

        for (_, joinHandleSlot) in actorHandles {
            let joinHandleOption = joinHandleSlot.lock().await.take();
            if let Some(joinHandle) = joinHandleOption {
                let _ = joinHandle.await;
            }
        }
    }

    pub fn active_count(&self) -> usize {
        self.actors.len()
    }
}
