use crate::context::NodeContext;
use crate::log::{scope_origin, MsgLog};
use anyhow::Result;
use axum::extract::Request;
use axum::http::header::{CACHE_CONTROL, HeaderValue};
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
    shutdown_tx: Option<oneshot::Sender<()>>,
    join_handle: Option<JoinHandle<()>>,
}

impl AxumHttpServer {
    pub async fn start(port: i32, router: Router) -> Result<Self> {
        let cors = CorsLayer::new()
            .allow_origin(Any)
            .allow_methods(Any)
            .allow_headers(Any);

        let app = router
            .layer(middleware::from_fn(http_logging_middleware))
            .layer(cors);

        let addr = SocketAddr::from(([0, 0, 0, 0], port as u16));
        let listener = TcpListener::bind(addr).await?;
        let (tx, rx) = oneshot::channel::<()>();

        info!("AxumHttpServer 已监听: http://{}", addr);

        let handle = tokio::spawn(async move {
            let server = axum::serve(listener, app).with_graceful_shutdown(async move {
                let _ = rx.await;
            });
            if let Err(err) = server.await {
                tracing::error!("AxumHttpServer 运行异常: {:?}", err);
            }
        });

        Ok(Self {
            shutdown_tx: Some(tx),
            join_handle: Some(handle),
        })
    }

    pub async fn stop(&mut self) {
        if let Some(tx) = self.shutdown_tx.take() {
            let _ = tx.send(());
        }
        if let Some(handle) = self.join_handle.take() {
            let _ = tokio::time::timeout(std::time::Duration::from_secs(5), handle).await;
        }
        info!("AxumHttpServer 已停止");
    }
}

async fn http_logging_middleware(req: Request, next: Next) -> Response {
    let method = req.method().to_string();
    let path = req.uri().path().to_string();
    let origin = format!("{}.http:{}:{}", NodeContext::process_name(), method, path);
    let start = Instant::now();

    let mut resp = scope_origin(origin, async move { next.run(req).await }).await;
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));

    let status = resp.status().as_u16();
    let cost_ms = start.elapsed().as_millis();
    if status >= 400 {
        MsgLog::http_err(&method, &path, status, cost_ms, resp.status().as_str());
    } else {
        MsgLog::http(&method, &path, status, cost_ms, "ok");
    }
    resp
}
