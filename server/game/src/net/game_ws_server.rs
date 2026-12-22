use crate::net::handle_ws_connection;
use anyhow::Result;
use axum::extract::ws::WebSocketUpgrade;
use axum::response::IntoResponse;
use axum::routing::get;
use axum::Router;
use std::net::SocketAddr;
use tokio::net::TcpListener;
use tokio::sync::oneshot;
use tokio::task::JoinHandle;
use tracing::info;

/// Game 节点 WebSocket 加密接入服务端（监听 `/ws`）
pub struct GameWsServer {
    shutdown_tx: Option<oneshot::Sender<()>>,
    join_handle: Option<JoinHandle<()>>,
}

async fn ws_upgrade_handler(ws: WebSocketUpgrade) -> impl IntoResponse {
    ws.on_upgrade(handle_ws_connection)
}

impl GameWsServer {
    pub async fn start(port: i32) -> Result<Self> {
        let app = Router::new().route("/ws", get(ws_upgrade_handler));
        let addr = SocketAddr::from(([0, 0, 0, 0], port as u16));
        let listener = TcpListener::bind(addr).await?;
        let (tx, rx) = oneshot::channel::<()>();

        info!("GameWsServer 已监听 WebSocket: ws://{}/ws", addr);

        let handle = tokio::spawn(async move {
            let server = axum::serve(listener, app).with_graceful_shutdown(async move {
                let _ = rx.await;
            });
            if let Err(err) = server.await {
                tracing::error!("GameWsServer 运行异常: {:?}", err);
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
        info!("GameWsServer 已停止");
    }
}
