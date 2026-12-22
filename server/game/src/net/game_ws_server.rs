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
    shutdown_sender: Option<oneshot::Sender<()>>,
    join_handle: Option<JoinHandle<()>>,
}

async fn ws_upgrade_handler(webSocketUpgrade: WebSocketUpgrade) -> impl IntoResponse {
    webSocketUpgrade.on_upgrade(handle_ws_connection)
}

impl GameWsServer {
    pub async fn start(listenPort: i32) -> Result<Self> {
        let router = Router::new().route("/ws", get(ws_upgrade_handler));
        let socketAddress = SocketAddr::from(([0, 0, 0, 0], listenPort as u16));
        let tcpListener = TcpListener::bind(socketAddress).await?;
        let (shutdownSender, shutdownReceiver) = oneshot::channel::<()>();

        info!("GameWsServer 已监听 WebSocket: ws://{}/ws", socketAddress);

        let joinHandle = tokio::spawn(async move {
            let webSocketServer = axum::serve(tcpListener, router).with_graceful_shutdown(async move {
                let _ = shutdownReceiver.await;
            });
            if let Err(serveError) = webSocketServer.await {
                tracing::error!("GameWsServer 运行异常: {:?}", serveError);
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
        info!("GameWsServer 已停止");
    }
}
