use crate::context::{NodeId, NodeInfo, NodeKind};
use crate::log::{current_origin, scope_origin};
use crate::nacos::NacosServiceDiscovery;
use crate::proto::rpc::center_rpc_service_client::CenterRpcServiceClient;
use crate::proto::rpc::daemon_rpc_service_client::DaemonRpcServiceClient;
use crate::proto::rpc::game_rpc_service_client::GameRpcServiceClient;
use crate::proto::rpc::gomoku_room_rpc_service_client::GomokuRoomRpcServiceClient;
use crate::rpc::NodeSubscriber;
use std::future::Future;
use std::time::Duration;
use tonic::metadata::MetadataValue;
use tonic::transport::Channel;
use tonic::Request;
use tracing::warn;

const MAX_GRPC_MSG_BYTES: usize = 16 * 1024 * 1024;
const DEFAULT_CALL_TIMEOUT: Duration = Duration::from_secs(10);

/// 跨进程 gRPC 调用门面（自动透传 x-source-origin、10s 超时收敛为 Option<R>）
pub struct Cluster;

impl Cluster {
    pub fn request<T>(payload: T) -> Request<T> {
        let mut req = Request::new(payload);
        let origin = current_origin();
        if let Ok(val) = MetadataValue::try_from(origin.as_str()) {
            req.metadata_mut().insert("x-source-origin", val);
        }
        req
    }

    fn center_client(ch: Channel) -> CenterRpcServiceClient<Channel> {
        CenterRpcServiceClient::new(ch)
            .max_decoding_message_size(MAX_GRPC_MSG_BYTES)
            .max_encoding_message_size(MAX_GRPC_MSG_BYTES)
    }

    fn game_client(ch: Channel) -> GameRpcServiceClient<Channel> {
        GameRpcServiceClient::new(ch)
            .max_decoding_message_size(MAX_GRPC_MSG_BYTES)
            .max_encoding_message_size(MAX_GRPC_MSG_BYTES)
    }

    fn gomoku_room_client(ch: Channel) -> GomokuRoomRpcServiceClient<Channel> {
        GomokuRoomRpcServiceClient::new(ch)
            .max_decoding_message_size(MAX_GRPC_MSG_BYTES)
            .max_encoding_message_size(MAX_GRPC_MSG_BYTES)
    }

    fn daemon_client(ch: Channel) -> DaemonRpcServiceClient<Channel> {
        DaemonRpcServiceClient::new(ch)
            .max_decoding_message_size(MAX_GRPC_MSG_BYTES)
            .max_encoding_message_size(MAX_GRPC_MSG_BYTES)
    }

    pub async fn call_center<R, F, Fut>(op: F) -> Option<R>
    where
        F: FnOnce(CenterRpcServiceClient<Channel>) -> Fut,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>>,
    {
        let ch = NodeSubscriber::global().get_single_channel(NodeKind::Center)?;
        let client = Self::center_client(ch);
        match tokio::time::timeout(DEFAULT_CALL_TIMEOUT, op(client)).await {
            Ok(Ok(resp)) => Some(resp.into_inner()),
            Ok(Err(status)) => {
                warn!("call_center RPC 返回错误: {}", status);
                None
            }
            Err(_) => {
                warn!("call_center RPC 超时 (>10s)");
                None
            }
        }
    }

    pub fn post_center<R, F, Fut>(op: F)
    where
        R: Send + 'static,
        F: FnOnce(CenterRpcServiceClient<Channel>) -> Fut + Send + 'static,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>> + Send + 'static,
    {
        let origin = current_origin();
        tokio::spawn(scope_origin(origin, async move {
            let _ = Self::call_center(op).await;
        }));
    }

    pub async fn call_game<R, F, Fut>(game_node_id: i32, op: F) -> Option<R>
    where
        F: FnOnce(GameRpcServiceClient<Channel>) -> Fut,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>>,
    {
        let ch = NodeSubscriber::global().get_channel(NodeKind::Game, NodeId(game_node_id))?;
        let client = Self::game_client(ch);
        match tokio::time::timeout(DEFAULT_CALL_TIMEOUT, op(client)).await {
            Ok(Ok(resp)) => Some(resp.into_inner()),
            Ok(Err(status)) => {
                warn!("call_game(game{}) RPC 返回错误: {}", game_node_id, status);
                None
            }
            Err(_) => {
                warn!("call_game(game{}) RPC 超时 (>10s)", game_node_id);
                None
            }
        }
    }

    pub fn post_game<R, F, Fut>(game_node_id: i32, op: F)
    where
        R: Send + 'static,
        F: FnOnce(GameRpcServiceClient<Channel>) -> Fut + Send + 'static,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>> + Send + 'static,
    {
        let origin = current_origin();
        tokio::spawn(scope_origin(origin, async move {
            let _ = Self::call_game(game_node_id, op).await;
        }));
    }

    pub fn post_all_game<R, F, Fut>(op: F)
    where
        R: Send + 'static,
        F: Fn(GameRpcServiceClient<Channel>) -> Fut + Send + Sync + 'static,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>> + Send + 'static,
    {
        let nodes = NacosServiceDiscovery::global().get_nodes(NodeKind::Game);
        let op = std::sync::Arc::new(op);
        let origin = current_origin();
        for node in nodes {
            let op = op.clone();
            let origin = origin.clone();
            tokio::spawn(scope_origin(origin, async move {
                let Some(ch) = NodeSubscriber::global().get_channel_for_node(&node) else {
                    return;
                };
                let client = Self::game_client(ch);
                let _ = tokio::time::timeout(DEFAULT_CALL_TIMEOUT, op(client)).await;
            }));
        }
    }

    pub async fn call_gomoku_room<R, F, Fut>(room_node_id: i32, op: F) -> Option<R>
    where
        F: FnOnce(GomokuRoomRpcServiceClient<Channel>) -> Fut,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>>,
    {
        let ch = NodeSubscriber::global().get_channel(NodeKind::Room, NodeId(room_node_id))?;
        let client = Self::gomoku_room_client(ch);
        match tokio::time::timeout(DEFAULT_CALL_TIMEOUT, op(client)).await {
            Ok(Ok(resp)) => Some(resp.into_inner()),
            Ok(Err(status)) => {
                warn!("call_gomoku_room(room{}) RPC 返回错误: {}", room_node_id, status);
                None
            }
            Err(_) => {
                warn!("call_gomoku_room(room{}) RPC 超时 (>10s)", room_node_id);
                None
            }
        }
    }

    pub fn post_gomoku_room<R, F, Fut>(room_node_id: i32, op: F)
    where
        R: Send + 'static,
        F: FnOnce(GomokuRoomRpcServiceClient<Channel>) -> Fut + Send + 'static,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>> + Send + 'static,
    {
        let origin = current_origin();
        tokio::spawn(scope_origin(origin, async move {
            let _ = Self::call_gomoku_room(room_node_id, op).await;
        }));
    }

    /// 并发调用全集群全部已注册节点的 DaemonRpcService
    pub async fn call_all_daemon<R, F, Fut>(op: F) -> Vec<(NodeInfo, Result<R, String>)>
    where
        R: Send + 'static,
        F: Fn(DaemonRpcServiceClient<Channel>) -> Fut + Send + Sync + 'static,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>> + Send + 'static,
    {
        let nodes = NacosServiceDiscovery::global().get_all_nodes();
        let op = std::sync::Arc::new(op);
        let origin = current_origin();
        let mut tasks = Vec::with_capacity(nodes.len());

        for node in nodes {
            let op = op.clone();
            let origin = origin.clone();
            tasks.push(tokio::spawn(scope_origin(origin, async move {
                let res = match NodeSubscriber::global().get_channel_for_node(&node) {
                    Some(ch) => {
                        let client = Self::daemon_client(ch);
                        match tokio::time::timeout(DEFAULT_CALL_TIMEOUT, op(client)).await {
                            Ok(Ok(r)) => Ok(r.into_inner()),
                            Ok(Err(s)) => Err(s.to_string()),
                            Err(_) => Err("RPC 超时".to_string()),
                        }
                    }
                    None => Err("无法建立 gRPC 通道".to_string()),
                };
                (node, res)
            })));
        }

        let mut results = Vec::with_capacity(tasks.len());
        for t in tasks {
            if let Ok(item) = t.await {
                results.push(item);
            }
        }
        results
    }
}
