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

    /// 包装内层 gRPC 服务并附加就绪闸门与调用日志拦截层
    fn layer(&self, innerService: S) -> Self::Service {
        RpcGateService {
            inner: innerService,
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

    /// 检查内层 gRPC 服务是否已就绪接收请求
    fn poll_ready(&mut self, pollContext: &mut Context<'_>) -> Poll<Result<(), Self::Error>> {
        self.inner.poll_ready(pollContext)
    }

    /// 拦截入站 gRPC 请求，执行未就绪拒绝、来源上下文注入与耗时日志记录
    fn call(&mut self, httpRequest: Request<BoxBody>) -> Self::Future {
        // 1. 校验就绪闸门，未就绪时仅放行健康检查与反射接口，其余拒绝
        let requestPath = httpRequest.uri().path().to_string();
        let isBypassPath = requestPath.starts_with("/grpc.health.v1.Health/")
            || requestPath.starts_with("/grpc.reflection.");
        let isReady = self.ready.load(Ordering::Acquire);
        if !isReady && !isBypassPath {
            let unavailableResponse =
                Status::unavailable("节点尚未就绪（NOT_SERVING）").into_http();
            return Box::pin(async move { Ok(unavailableResponse) });
        }

        // 2. 提取调用来源头并注入当前 RPC 调用上下文
        let sourceOrigin = httpRequest
            .headers()
            .get(crate::rpc::HEADER_SOURCE_ORIGIN)
            .and_then(|headerValue| headerValue.to_str().ok())
            .unwrap_or("unknown")
            .to_string();
        let callOrigin = format!("{}.rpc:{}", NodeContext::process_name(), requestPath);
        let mut innerService = self.inner.clone();
        let startInstant = Instant::now();

        // 3. 执行内层服务并在返回后记录入站耗时与 gRPC 状态日志
        Box::pin(scope_origin(callOrigin, async move {
            let responseResult = innerService.call(httpRequest).await;
            let costMillis = startInstant.elapsed().as_millis();
            if !isBypassPath {
                let grpcStatusText = match &responseResult {
                    Ok(httpResponse) => httpResponse
                        .headers()
                        .get("grpc-status")
                        .and_then(|headerValue| headerValue.to_str().ok())
                        .unwrap_or("0"),
                    Err(_) => "ERR",
                };
                MsgLog::rpc(
                    "IN",
                    &requestPath,
                    &sourceOrigin,
                    costMillis,
                    grpcStatusText,
                );
            }
            responseResult
        }))
    }
}

/// 统一 gRPC 服务端基座（就绪闸门 + DaemonRpc + tonic-health + tonic-reflection + 来源日志）
pub struct RpcServer {
    ready: Arc<AtomicBool>,
    health_reporter: tonic_health::server::HealthReporter,
    shutdown_sender: Option<oneshot::Sender<()>>,
    join_handle: Option<JoinHandle<()>>,
}

impl RpcServer {
    /// 在独立 gRPC Runtime 上启动服务端并默认挂载运维、健康检查与反射服务
    pub async fn start(listenPort: i32, extraRoutes: Routes) -> Result<Self> {
        // 1. 初始化未就绪状态、健康检查服务、反射服务与通用运维 Daemon 服务
        let readyFlag = Arc::new(AtomicBool::new(false));
        let (mut healthReporter, healthService) = tonic_health::server::health_reporter();
        healthReporter
            .set_service_status("", tonic_health::ServingStatus::NotServing)
            .await;

        let reflectionService = tonic_reflection::server::Builder::configure()
            .register_encoded_file_descriptor_set(FILE_DESCRIPTOR_SET)
            .build_v1()?;

        let daemonService = DaemonRpcServiceServer::new(DaemonRpcImpl::from_container(
            crate::di::Container::global(),
        ))
        .max_decoding_message_size(MAX_GRPC_MSG_BYTES)
        .max_encoding_message_size(MAX_GRPC_MSG_BYTES);

        // 2. 合并业务路由并在独立 gRPC Runtime 上启动带就绪闸门的 Tonic 服务端
        let allRoutes = extraRoutes
            .add_service(daemonService)
            .add_service(healthService)
            .add_service(reflectionService);

        let socketAddress = SocketAddr::from(([0, 0, 0, 0], listenPort as u16));
        let (shutdownSender, shutdownReceiver) = oneshot::channel::<()>();
        let gateLayer = RpcGateLayer {
            ready: readyFlag.clone(),
        };

        info!("RpcServer 正在独立 gRPC Runtime 启动并监听: {}", socketAddress);

        let joinHandle = crate::rpc::grpc_runtime_handle().spawn(async move {
            let serveResult = Server::builder()
                .http2_keepalive_interval(Some(Duration::from_secs(30)))
                .http2_keepalive_timeout(Some(Duration::from_secs(10)))
                .layer(gateLayer)
                .add_routes(allRoutes)
                .serve_with_shutdown(socketAddress, async move {
                    let _ = shutdownReceiver.await;
                })
                .await;
            if let Err(serveError) = serveResult {
                tracing::error!("RpcServer 运行异常: {:?}", serveError);
            }
        });

        // 3. 短暂等待监听 socket 绑定完成后返回服务端控制句柄
        tokio::time::sleep(Duration::from_millis(50)).await;

        Ok(Self {
            ready: readyFlag,
            health_reporter: healthReporter,
            shutdown_sender: Some(shutdownSender),
            join_handle: Some(joinHandle),
        })
    }

    /// 打开就绪闸门并将健康检查状态切换为 SERVING
    pub async fn mark_ready(&mut self) {
        self.ready.store(true, Ordering::Release);
        self.health_reporter
            .set_service_status("", tonic_health::ServingStatus::Serving)
            .await;
        info!("RpcServer 已切换为 SERVING 就绪状态");
    }

    /// 切换为未就绪状态并优雅排空停止 gRPC 服务端
    pub async fn stop(&mut self) {
        self.ready.store(false, Ordering::Release);
        self.health_reporter
            .set_service_status("", tonic_health::ServingStatus::NotServing)
            .await;
        if let Some(shutdownSender) = self.shutdown_sender.take() {
            let _ = shutdownSender.send(());
        }
        if let Some(joinHandle) = self.join_handle.take() {
            let _ = tokio::time::timeout(Duration::from_secs(5), joinHandle).await;
        }
        info!("RpcServer 已排空并停止");
    }
}
