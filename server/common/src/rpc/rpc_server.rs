use crate::context::NodeContext;
use crate::log::{scope_origin, MsgLog};
use crate::proto::rpc::daemon_rpc_service_server::DaemonRpcServiceServer;
use crate::proto::FILE_DESCRIPTOR_SET;
use crate::rpc::DaemonRpcImpl;
use anyhow::Result;
use futures::future::BoxFuture;
use http::{Request, Response};
use std::net::SocketAddr;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::task::{Context, Poll};
use std::time::{Duration, Instant};
use tokio::sync::oneshot;
use tokio::task::JoinHandle;
use tonic::body::BoxBody;
use tonic::service::Routes;
use tonic::transport::Server;
use tonic::Status;
use tower::{Layer, Service};
use tracing::info;

const MAX_GRPC_MSG_BYTES: usize = 16 * 1024 * 1024;

#[derive(Clone)]
struct RpcGateLayer {
    ready: Arc<AtomicBool>,
}

impl<S> Layer<S> for RpcGateLayer {
    type Service = RpcGateService<S>;

    fn layer(&self, inner: S) -> Self::Service {
        RpcGateService {
            inner,
            ready: self.ready.clone(),
        }
    }
}

#[derive(Clone)]
struct RpcGateService<S> {
    inner: S,
    ready: Arc<AtomicBool>,
}

impl<S> Service<Request<BoxBody>> for RpcGateService<S>
where
    S: Service<Request<BoxBody>, Response = Response<BoxBody>> + Clone + Send + 'static,
    S::Future: Send + 'static,
{
    type Response = S::Response;
    type Error = S::Error;
    type Future = BoxFuture<'static, Result<Self::Response, Self::Error>>;

    fn poll_ready(&mut self, cx: &mut Context<'_>) -> Poll<Result<(), Self::Error>> {
        self.inner.poll_ready(cx)
    }

    fn call(&mut self, req: Request<BoxBody>) -> Self::Future {
        let path = req.uri().path().to_string();
        let is_bypass = path.starts_with("/grpc.health.v1.Health/")
            || path.starts_with("/grpc.reflection.");
        let ready = self.ready.load(Ordering::Acquire);
        if !ready && !is_bypass {
            let resp = Status::unavailable("节点尚未就绪（NOT_SERVING）").into_http();
            return Box::pin(async move { Ok(resp) });
        }

        let source = req
            .headers()
            .get("x-source-origin")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("unknown")
            .to_string();
        let origin = format!("{}.rpc:{}", NodeContext::process_name(), path);
        let mut inner = self.inner.clone();
        let start = Instant::now();

        Box::pin(scope_origin(origin, async move {
            let res = inner.call(req).await;
            let cost_ms = start.elapsed().as_millis();
            if !is_bypass {
                let status_str = match &res {
                    Ok(r) => r
                        .headers()
                        .get("grpc-status")
                        .and_then(|v| v.to_str().ok())
                        .unwrap_or("0"),
                    Err(_) => "ERR",
                };
                MsgLog::rpc("IN", &path, &source, cost_ms, status_str);
            }
            res
        }))
    }
}

/// 统一 gRPC 服务端基座（就绪闸门 + DaemonRpc + tonic-health + tonic-reflection + 来源日志）
pub struct RpcServer {
    ready: Arc<AtomicBool>,
    health_reporter: tonic_health::server::HealthReporter,
    shutdown_tx: Option<oneshot::Sender<()>>,
    join_handle: Option<JoinHandle<()>>,
}

impl RpcServer {
    pub async fn start(port: i32, extra_routes: Routes) -> Result<Self> {
        let ready = Arc::new(AtomicBool::new(false));
        let (mut health_reporter, health_service) = tonic_health::server::health_reporter();
        health_reporter
            .set_service_status("", tonic_health::ServingStatus::NotServing)
            .await;

        let reflection_service = tonic_reflection::server::Builder::configure()
            .register_encoded_file_descriptor_set(FILE_DESCRIPTOR_SET)
            .build_v1()?;

        let daemon_service =
            DaemonRpcServiceServer::new(DaemonRpcImpl::from_container(crate::di::Container::global()))
                .max_decoding_message_size(MAX_GRPC_MSG_BYTES)
                .max_encoding_message_size(MAX_GRPC_MSG_BYTES);

        let routes = extra_routes
            .add_service(daemon_service)
            .add_service(health_service)
            .add_service(reflection_service);

        let addr = SocketAddr::from(([0, 0, 0, 0], port as u16));
        let (tx, rx) = oneshot::channel::<()>();
        let gate_layer = RpcGateLayer {
            ready: ready.clone(),
        };

        info!("RpcServer 正在启动并监听 gRPC: {}", addr);

        let handle = tokio::spawn(async move {
            let res = Server::builder()
                .http2_keepalive_interval(Some(Duration::from_secs(30)))
                .http2_keepalive_timeout(Some(Duration::from_secs(10)))
                .layer(gate_layer)
                .add_routes(routes)
                .serve_with_shutdown(addr, async move {
                    let _ = rx.await;
                })
                .await;
            if let Err(err) = res {
                tracing::error!("RpcServer 运行异常: {:?}", err);
            }
        });

        // 稍微等待监听 socket 绑定完成
        tokio::time::sleep(Duration::from_millis(50)).await;

        Ok(Self {
            ready,
            health_reporter,
            shutdown_tx: Some(tx),
            join_handle: Some(handle),
        })
    }

    pub async fn mark_ready(&mut self) {
        self.ready.store(true, Ordering::Release);
        self.health_reporter
            .set_service_status("", tonic_health::ServingStatus::Serving)
            .await;
        info!("RpcServer 已切换为 SERVING 就绪状态");
    }

    pub async fn stop(&mut self) {
        self.ready.store(false, Ordering::Release);
        self.health_reporter
            .set_service_status("", tonic_health::ServingStatus::NotServing)
            .await;
        if let Some(tx) = self.shutdown_tx.take() {
            let _ = tx.send(());
        }
        if let Some(handle) = self.join_handle.take() {
            let _ = tokio::time::timeout(Duration::from_secs(5), handle).await;
        }
        info!("RpcServer 已排空并停止");
    }
}
