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
    reply_tx: Option<oneshot::Sender<Result<BoxAny, ActorError>>>,
}

struct ActorHandle {
    tx: mpsc::UnboundedSender<Envelope>,
    join: Arc<Mutex<Option<JoinHandle<()>>>>,
}

/// 同类 Actor 实例注册表与消息分发器（基于 DashMap + 独立 Tokio 任务邮箱）
pub struct ActorGroup<Id: ActorId, S: ActorState> {
    actors: DashMap<Id, ActorHandle>,
    handlers: DashMap<TypeId, RegisteredHandler<Id, S>>,
    shutting_down: AtomicBool,
}

fn short_type_name<T: 'static>() -> &'static str {
    let full = std::any::type_name::<T>();
    full.rsplit("::").next().unwrap_or(full)
}

fn assert_proto_naming<Ask: 'static, Answer: 'static>() -> &'static str {
    let ask_name = short_type_name::<Ask>();
    let answer_name = short_type_name::<Answer>();
    assert!(
        ask_name.ends_with("Ask"),
        "Actor 请求消息类型必须以 Ask 结尾，实际: {ask_name}"
    );
    assert!(
        answer_name.ends_with("Answer"),
        "Actor 响应消息类型必须以 Answer 结尾，实际: {answer_name}"
    );
    ask_name
}

impl<Id: ActorId, S: ActorState> ActorGroup<Id, S> {
    pub fn new() -> Arc<Self> {
        Arc::new(Self {
            actors: DashMap::new(),
            handlers: DashMap::new(),
            shutting_down: AtomicBool::new(false),
        })
    }

    pub fn register_handler<Ask, Answer, F>(&self, spawn: bool, request: bool, f: F)
    where
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
        F: for<'a> Fn(&'a mut ActorContext<Id, S>, Ask, bool) -> ActorFuture<'a, Answer>
            + Send
            + Sync
            + 'static,
    {
        let ask_name = assert_proto_naming::<Ask, Answer>();
        let ask_type = TypeId::of::<Ask>();
        if self.handlers.contains_key(&ask_type) {
            panic!(
                "Actor {} 重复注册消息处理器: {}",
                Id::actor_type_name(),
                ask_name
            );
        }
        let func = Arc::new(f);
        let erased: HandlerFn<Id, S> = Arc::new(move |ctx, payload, spawning| {
            let ask = *payload
                .downcast::<Ask>()
                .expect("Actor 消息类型转换失败");
            let func = func.clone();
            Box::pin(async move {
                let ans = func(ctx, ask, spawning).await?;
                Ok(Box::new(ans) as BoxAny)
            })
        });
        self.handlers.insert(
            ask_type,
            RegisteredHandler {
                spawn,
                request,
                ask_name,
                handler: erased,
            },
        );
    }

    fn actor_origin(id: &Id) -> String {
        format!(
            "{}.{}({})",
            NodeContext::process_name(),
            Id::actor_type_name(),
            id
        )
    }

    fn dispatch_envelope(
        self: &Arc<Self>,
        id: Id,
        ask_type: TypeId,
        payload: BoxAny,
        initial_state: Option<S>,
        reply_tx: Option<oneshot::Sender<Result<BoxAny, ActorError>>>,
    ) -> Result<(), ActorError> {
        let reg = self
            .handlers
            .get(&ask_type)
            .ok_or_else(|| ActorError::HandlerNotFound(format!("{ask_type:?}")))?;
        let can_spawn = reg.spawn;
        let can_request = reg.request;
        let ask_name = reg.ask_name;
        drop(reg);

        if initial_state.is_some() && !(can_spawn && !can_request) {
            return Err(ActorError::InitialStateNotAllowed);
        }

        let (mut payload, mut reply_tx) = (payload, reply_tx);

        if let Some(existing) = self.actors.get(&id) {
            if !can_request {
                return Err(ActorError::AlreadyExists);
            }
            let env = Envelope {
                ask_type,
                ask_name,
                payload,
                spawning: false,
                reply_tx,
            };
            match existing.tx.send(env) {
                Ok(()) => return Ok(()),
                Err(send_err) => {
                    payload = send_err.0.payload;
                    reply_tx = send_err.0.reply_tx;
                }
            }
            drop(existing);
            if !can_spawn {
                return Err(ActorError::NotFound);
            }
        } else if !can_spawn {
            return Err(ActorError::NotFound);
        }

        if self.shutting_down.load(Ordering::Acquire) {
            return Err(ActorError::ShuttingDown);
        }

        match self.actors.entry(id.clone()) {
            Entry::Occupied(entry) => {
                if !can_request {
                    return Err(ActorError::AlreadyExists);
                }
                let env = Envelope {
                    ask_type,
                    ask_name,
                    payload,
                    spawning: false,
                    reply_tx,
                };
                entry
                    .get()
                    .tx
                    .send(env)
                    .map_err(|_| ActorError::NotFound)?;
                Ok(())
            }
            Entry::Vacant(vacant) => {
                let (tx, rx) = mpsc::unbounded_channel::<Envelope>();
                let env = Envelope {
                    ask_type,
                    ask_name,
                    payload,
                    spawning: true,
                    reply_tx,
                };
                let _ = tx.send(env);

                let join_slot: Arc<Mutex<Option<JoinHandle<()>>>> = Arc::new(Mutex::new(None));
                vacant.insert(ActorHandle {
                    tx,
                    join: join_slot.clone(),
                });

                let group = self.clone();
                let actor_id = id.clone();
                let handle = tokio::spawn(async move {
                    group.run_actor_loop(actor_id, initial_state, rx).await;
                });
                if let Ok(mut guard) = join_slot.try_lock() {
                    *guard = Some(handle);
                }
                Ok(())
            }
        }
    }

    async fn run_actor_loop(
        self: Arc<Self>,
        id: Id,
        initial_state: Option<S>,
        mut rx: mpsc::UnboundedReceiver<Envelope>,
    ) {
        let origin = Self::actor_origin(&id);
        let mut ctx = ActorContext::new(id.clone(), initial_state);

        let group_ref = self.clone();
        scope_origin(origin.clone(), async move {
            while let Some(env) = rx.recv().await {
                let start = Instant::now();
                let handler_opt = group_ref
                    .handlers
                    .get(&env.ask_type)
                    .map(|h| h.handler.clone());
                let Some(handler) = handler_opt else {
                    if let Some(tx) = env.reply_tx {
                        let _ = tx.send(Err(ActorError::HandlerNotFound(env.ask_name.to_string())));
                    }
                    continue;
                };

                let result = handler(&mut ctx, env.payload, env.spawning).await;
                let cost_ms = start.elapsed().as_millis();
                match result {
                    Ok(answer) => {
                        if cost_ms >= 50 {
                            MsgLog::actor(&origin, env.ask_name, cost_ms, true);
                        }
                        if let Some(tx) = env.reply_tx {
                            let _ = tx.send(Ok(answer));
                        }
                    }
                    Err(err_msg) => {
                        MsgLog::actor(&origin, env.ask_name, cost_ms, false);
                        if let Some(tx) = env.reply_tx {
                            let _ = tx.send(Err(ActorError::HandlerFailed(err_msg)));
                        } else {
                            error!("Actor {} 处理 post {} 失败: {}", origin, env.ask_name, err_msg);
                        }
                    }
                }

                if ctx.is_closing() {
                    break;
                }
            }

            group_ref.actors.remove(&id);
            rx.close();
            while let Some(pending) = rx.recv().await {
                if let Some(tx) = pending.reply_tx {
                    let _ = tx.send(Err(ActorError::NotFound));
                }
            }

            for hook in ctx.drain_close_hooks() {
                hook().await;
            }
        })
        .await;
    }

    pub async fn call_proto<Ask, Answer>(
        self: &Arc<Self>,
        id: Id,
        ask: Ask,
        initial_state: Option<S>,
    ) -> Option<Answer>
    where
        Ask: Message + Default + 'static,
        Answer: Message + Default + 'static,
    {
        let target_origin = Self::actor_origin(&id);
        if current_origin() == target_origin {
            error!(
                "检测到 Actor 自调用死锁风险，已拦截 call_proto: {} -> {}",
                target_origin,
                short_type_name::<Ask>()
            );
            return None;
        }
        let (tx, rx) = oneshot::channel();
        if let Err(err) = self.dispatch_envelope(
            id,
            TypeId::of::<Ask>(),
            Box::new(ask),
            initial_state,
            Some(tx),
        ) {
            match err {
                ActorError::NotFound | ActorError::ShuttingDown | ActorError::AlreadyExists => {}
                other => warn!("call_proto 派发失败 ({}): {}", target_origin, other),
            }
            return None;
        }
        match rx.await {
            Ok(Ok(boxed)) => boxed.downcast::<Answer>().ok().map(|b| *b),
            Ok(Err(err)) => {
                match err {
                    ActorError::NotFound => {}
                    other => warn!("call_proto 返回错误 ({}): {}", target_origin, other),
                }
                None
            }
            Err(_) => None,
        }
    }

    pub fn post_proto<Ask>(self: &Arc<Self>, id: Id, ask: Ask, initial_state: Option<S>)
    where
        Ask: Message + Default + 'static,
    {
        if let Err(err) = self.dispatch_envelope(
            id.clone(),
            TypeId::of::<Ask>(),
            Box::new(ask),
            initial_state,
            None,
        ) {
            match err {
                ActorError::NotFound | ActorError::ShuttingDown => {}
                other => warn!(
                    "post_proto 派发失败 ({}): {}",
                    Self::actor_origin(&id),
                    other
                ),
            }
        }
    }

    pub fn broadcast_proto<Ask>(self: &Arc<Self>, ask: Ask)
    where
        Ask: Message + Clone + Default + 'static,
    {
        let ids: Vec<Id> = self.actors.iter().map(|e| e.key().clone()).collect();
        for id in ids {
            self.post_proto(id, ask.clone(), None);
        }
    }

    pub async fn finalize_proto<Ask>(self: &Arc<Self>, ask: Ask)
    where
        Ask: Message + Clone + Default + 'static,
    {
        self.shutting_down.store(true, Ordering::Release);
        let handles: Vec<(Id, Arc<Mutex<Option<JoinHandle<()>>>>)> = self
            .actors
            .iter()
            .map(|e| (e.key().clone(), e.value().join.clone()))
            .collect();

        for (id, _) in &handles {
            if let Some(entry) = self.actors.get(id) {
                let ask_name = short_type_name::<Ask>();
                let _ = entry.tx.send(Envelope {
                    ask_type: TypeId::of::<Ask>(),
                    ask_name,
                    payload: Box::new(ask.clone()),
                    spawning: false,
                    reply_tx: None,
                });
            }
        }

        for (_, join_slot) in handles {
            let jh = join_slot.lock().await.take();
            if let Some(handle) = jh {
                let _ = handle.await;
            }
        }
    }

    pub fn active_count(&self) -> usize {
        self.actors.len()
    }
}
