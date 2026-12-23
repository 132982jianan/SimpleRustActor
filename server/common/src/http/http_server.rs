use crate::context::NodeContext;
use crate::log::{scope_origin, MsgLog};
use anyhow::Result;
use axum::body::{Body, HttpBody};
use axum::extract::Request;
use axum::http::header::{HeaderValue, CACHE_CONTROL};
use axum::http::StatusCode;
use axum::middleware::{self, Next};
use axum::response::{IntoResponse, Response};
use axum::Router;
use std::net::SocketAddr;
use std::time::Instant;
use tokio::net::TcpListener;
use tokio::sync::oneshot;
use tokio::task::JoinHandle;
use tower_http::cors::{Any, CorsLayer};
use tracing::info;

/// 单次 HTTP 请求/响应体最大缓存采样字节数（防止超大报文导致内存膨胀）
const MAX_HTTP_LOG_BODY_BYTES: usize = 4 * 1024 * 1024;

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
    let requestTarget = httpRequest
        .uri()
        .path_and_query()
        .map(|pathAndQuery| pathAndQuery.as_str().to_string())
        .unwrap_or_else(|| requestPath.clone());
    let callOrigin = format!(
        "{}.http:{}:{}",
        NodeContext::process_name(),
        httpMethod,
        requestPath
    );
    let startInstant = Instant::now();

    let (requestBodyText, forwardRequest) = match capture_request_body(httpRequest).await {
        Ok(captured) => captured,
        Err(errorText) => {
            let costMillis = startInstant.elapsed().as_millis();
            MsgLog::http_err(
                &httpMethod,
                &requestTarget,
                StatusCode::BAD_REQUEST.as_u16(),
                costMillis,
                "<read_failed>",
                &errorText,
            );
            return (StatusCode::BAD_REQUEST, errorText).into_response();
        }
    };

    let mut httpResponse =
        scope_origin(callOrigin, async move { nextHandler.run(forwardRequest).await }).await;
    httpResponse
        .headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));

    let statusCode = httpResponse.status().as_u16();
    let statusText = httpResponse.status().as_str().to_string();
    let (responseBodyText, rebuiltResponse) = capture_response_body(httpResponse).await;
    let costMillis = startInstant.elapsed().as_millis();
    if statusCode >= 400 {
        let errorSummary = if responseBodyText == "-" {
            statusText.as_str()
        } else {
            responseBodyText.as_str()
        };
        MsgLog::http_err(
            &httpMethod,
            &requestTarget,
            statusCode,
            costMillis,
            &requestBodyText,
            errorSummary,
        );
    } else {
        MsgLog::http(
            &httpMethod,
            &requestTarget,
            statusCode,
            costMillis,
            &requestBodyText,
            &responseBodyText,
        );
    }
    rebuiltResponse
}

async fn capture_request_body(httpRequest: Request) -> std::result::Result<(String, Request), String> {
    let (requestParts, requestBody) = httpRequest.into_parts();
    if requestBody.size_hint().lower() > MAX_HTTP_LOG_BODY_BYTES as u64 {
        return Ok((
            format!("<body_too_large: >{} bytes>", MAX_HTTP_LOG_BODY_BYTES),
            Request::from_parts(requestParts, requestBody),
        ));
    }
    let requestBytes = axum::body::to_bytes(requestBody, MAX_HTTP_LOG_BODY_BYTES)
        .await
        .map_err(|readError| format!("读取请求体失败: {readError}"))?;
    let requestBodyText = format_http_body(&requestBytes);
    Ok((
        requestBodyText,
        Request::from_parts(requestParts, Body::from(requestBytes)),
    ))
}

async fn capture_response_body(httpResponse: Response) -> (String, Response) {
    let (responseParts, responseBody) = httpResponse.into_parts();
    if responseBody.size_hint().lower() > MAX_HTTP_LOG_BODY_BYTES as u64 {
        return (
            format!("<body_too_large: >{} bytes>", MAX_HTTP_LOG_BODY_BYTES),
            Response::from_parts(responseParts, responseBody),
        );
    }
    match axum::body::to_bytes(responseBody, MAX_HTTP_LOG_BODY_BYTES).await {
        Ok(responseBytes) => {
            let responseBodyText = format_http_body(&responseBytes);
            (
                responseBodyText,
                Response::from_parts(responseParts, Body::from(responseBytes)),
            )
        }
        Err(readError) => (
            format!("<read_response_failed: {readError}>"),
            Response::from_parts(responseParts, Body::empty()),
        ),
    }
}

fn format_http_body(bodyBytes: &[u8]) -> String {
    if bodyBytes.is_empty() {
        return "-".to_string();
    }
    match std::str::from_utf8(bodyBytes) {
        Ok(utf8Text) => utf8Text
            .replace("\r\n", " ")
            .replace(['\r', '\n'], " "),
        Err(_) => format!("<binary {} bytes>", bodyBytes.len()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::context::{NodeId, NodeKind};
    use axum::routing::{get, post};
    use axum::Json;
    use serde_json::{json, Value};
    use std::io;
    use std::sync::{Arc, Mutex};
    use tower::ServiceExt;

    #[derive(Clone, Default)]
    struct SharedLogBuffer(Arc<Mutex<Vec<u8>>>);

    impl io::Write for SharedLogBuffer {
        fn write(&mut self, buf: &[u8]) -> io::Result<usize> {
            self.0.lock().unwrap().extend_from_slice(buf);
            Ok(buf.len())
        }

        fn flush(&mut self) -> io::Result<()> {
            Ok(())
        }
    }

    #[tokio::test]
    async fn http_logging_middleware_logs_request_and_response_body() {
        NodeContext::init_identity(NodeKind::Portal, NodeId::new(1));

        let logBuffer = SharedLogBuffer::default();
        let writerBuffer = logBuffer.clone();
        let subscriber = tracing_subscriber::fmt()
            .with_ansi(false)
            .without_time()
            .with_writer(move || writerBuffer.clone())
            .finish();

        let _guard = tracing::subscriber::set_default(subscriber);

        let appRouter = Router::new()
            .route(
                "/game",
                get(|| async { Json(json!({ "host": "127.0.0.1", "port": 20001 })) }),
            )
            .route(
                "/echo",
                post(|Json(payload): Json<Value>| async move { Json(payload) }),
            )
            .route(
                "/fail",
                post(|| async { (StatusCode::BAD_REQUEST, r#"{"error":"invalid_param"}"#) }),
            )
            .layer(middleware::from_fn(http_logging_middleware));

        let getResponse = appRouter
            .clone()
            .oneshot(
                Request::builder()
                    .method("GET")
                    .uri("/game?channel=test")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(getResponse.status(), StatusCode::OK);
        let getBytes = axum::body::to_bytes(getResponse.into_body(), 1024)
            .await
            .unwrap();
        assert_eq!(
            std::str::from_utf8(&getBytes).unwrap(),
            r#"{"host":"127.0.0.1","port":20001}"#
        );

        let postResponse = appRouter
            .clone()
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/echo")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"targetTimeMs":123456}"#))
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(postResponse.status(), StatusCode::OK);
        let postBytes = axum::body::to_bytes(postResponse.into_body(), 1024)
            .await
            .unwrap();
        assert_eq!(
            std::str::from_utf8(&postBytes).unwrap(),
            r#"{"targetTimeMs":123456}"#
        );

        let errResponse = appRouter
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/fail")
                    .body(Body::from(r#"{"bad":1}"#))
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(errResponse.status(), StatusCode::BAD_REQUEST);

        let capturedLogs = String::from_utf8(logBuffer.0.lock().unwrap().clone()).unwrap();
        assert!(
            capturedLogs.contains(
                r#"GET /game?channel=test status=200"#
            ) && capturedLogs.contains(
                r#"req=- resp={"host":"127.0.0.1","port":20001}"#
            ),
            "unexpected GET log: {capturedLogs}"
        );
        assert!(
            capturedLogs.contains(r#"POST /echo status=200"#)
                && capturedLogs
                    .contains(r#"req={"targetTimeMs":123456} resp={"targetTimeMs":123456}"#),
            "unexpected POST log: {capturedLogs}"
        );
        assert!(
            capturedLogs.contains(r#"[HTTP-ERR] origin=portal POST /fail status=400"#)
                && capturedLogs.contains(r#"req={"bad":1} err={"error":"invalid_param"}"#),
            "unexpected ERR log: {capturedLogs}"
        );
    }
}
