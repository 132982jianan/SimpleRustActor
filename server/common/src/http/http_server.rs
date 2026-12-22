use crate::context::NodeContext;
use crate::log::{scope_origin, MsgLog};
use anyhow::Result;
use axum::extract::Request;
use axum::http::header::{HeaderValue, CACHE_CONTROL};
use axum::middleware::{self, Next};
use axum::response::Response;
use axum::Router;
use std::net::SocketAddr;
use std::time::Instant;
use tokio::net::TcpListener;
use tokio::sync::oneshot;
use tokio::task::JoinHandle;
use tower_http::cors::{Any, CorsLayer};
use tracing::info;

/// Axum HTTP 服务端封装（统一 CORS、Cache-Control: no-store、CallOrigin 与 [HTTP] 日志中间件）
pub struct AxumHttpServer {
    shutdown_sender: Option<oneshot::Sender<()>>,
    join_handle: Option<JoinHandle<()>>,
}

impl AxumHttpServer {
    pub async fn start(listenPort: i32, httpRouter: Router) -> Result<Self> {
        let corsLayer = CorsLayer::new()
            .allow_origin(Any)
            .allow_methods(Any)
            .allow_headers(Any);

        let routerWithMiddleware = httpRouter
            .layer(middleware::from_fn(http_logging_middleware))
            .layer(corsLayer);

        let socketAddress = SocketAddr::from(([0, 0, 0, 0], listenPort as u16));
        let tcpListener = TcpListener::bind(socketAddress).await?;
        let (shutdownSender, shutdownReceiver) = oneshot::channel::<()>();

        info!("AxumHttpServer 已监听: http://{}", socketAddress);

        let joinHandle = tokio::spawn(async move {
            let httpServer = axum::serve(tcpListener, routerWithMiddleware)
                .with_graceful_shutdown(async move {
                    let _ = shutdownReceiver.await;
                });
            if let Err(serveError) = httpServer.await {
                tracing::error!("AxumHttpServer 运行异常: {:?}", serveError);
            }
        });

        Ok(Self {
            shutdown_sender: Some(shutdownSender),
            join_handle: Some(joinHandle),
        })
    }

    pub async fn stop(&mut self) {
        if let Some(shutdownSender) = self.shutdown_sender.take() {
            let _ = shutdownSender.send(());
        }
        if let Some(joinHandle) = self.join_handle.take() {
            let _ = tokio::time::timeout(std::time::Duration::from_secs(5), joinHandle).await;
        }
        info!("AxumHttpServer 已停止");
    }
}

async fn http_logging_middleware(httpRequest: Request, nextHandler: Next) -> Response {
    let httpMethod = httpRequest.method().to_string();
    let requestPath = httpRequest.uri().path().to_string();
    let callOrigin = format!(
        "{}.http:{}:{}",
        NodeContext::process_name(),
        httpMethod,
        requestPath
    );
    let startInstant = Instant::now();

    let mut httpResponse =
        scope_origin(callOrigin, async move { nextHandler.run(httpRequest).await }).await;
    httpResponse
        .headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));

    let statusCode = httpResponse.status().as_u16();
    let costMillis = startInstant.elapsed().as_millis();
    if statusCode >= 400 {
        MsgLog::http_err(
            &httpMethod,
            &requestPath,
            statusCode,
            costMillis,
            httpResponse.status().as_str(),
        );
    } else {
        MsgLog::http(&httpMethod, &requestPath, statusCode, costMillis, "ok");
    }
    httpResponse
}
