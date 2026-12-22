use crate::context::{NodeId, NodeInfo, NodeKind};
use crate::log::{current_origin, scope_origin};
use crate::nacos::NacosServiceDiscovery;
use crate::proto::rpc::center_rpc_service_client::CenterRpcServiceClient;
use crate::proto::rpc::daemon_rpc_service_client::DaemonRpcServiceClient;
use crate::proto::rpc::game_rpc_service_client::GameRpcServiceClient;
use crate::proto::rpc::gomoku_room_rpc_service_client::GomokuRoomRpcServiceClient;
use crate::rpc::{NodeSubscriber, HEADER_SOURCE_ORIGIN};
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
        let mut grpcRequest = Request::new(payload);
        let callOrigin = current_origin();
        if let Ok(headerValue) = MetadataValue::try_from(callOrigin.as_str()) {
            grpcRequest
                .metadata_mut()
                .insert(HEADER_SOURCE_ORIGIN, headerValue);
        }
        grpcRequest
    }

    fn center_client(grpcChannel: Channel) -> CenterRpcServiceClient<Channel> {
        CenterRpcServiceClient::new(grpcChannel)
            .max_decoding_message_size(MAX_GRPC_MSG_BYTES)
            .max_encoding_message_size(MAX_GRPC_MSG_BYTES)
    }

    fn game_client(grpcChannel: Channel) -> GameRpcServiceClient<Channel> {
        GameRpcServiceClient::new(grpcChannel)
            .max_decoding_message_size(MAX_GRPC_MSG_BYTES)
            .max_encoding_message_size(MAX_GRPC_MSG_BYTES)
    }

    fn gomoku_room_client(grpcChannel: Channel) -> GomokuRoomRpcServiceClient<Channel> {
        GomokuRoomRpcServiceClient::new(grpcChannel)
            .max_decoding_message_size(MAX_GRPC_MSG_BYTES)
            .max_encoding_message_size(MAX_GRPC_MSG_BYTES)
    }

    fn daemon_client(grpcChannel: Channel) -> DaemonRpcServiceClient<Channel> {
        DaemonRpcServiceClient::new(grpcChannel)
            .max_decoding_message_size(MAX_GRPC_MSG_BYTES)
            .max_encoding_message_size(MAX_GRPC_MSG_BYTES)
    }

    pub async fn call_center<R, F, Fut>(rpcCall: F) -> Option<R>
    where
        F: FnOnce(CenterRpcServiceClient<Channel>) -> Fut,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>>,
    {
        let grpcChannel = NodeSubscriber::global().get_single_channel(NodeKind::Center)?;
        let centerClient = Self::center_client(grpcChannel);
        match tokio::time::timeout(DEFAULT_CALL_TIMEOUT, rpcCall(centerClient)).await {
            Ok(Ok(grpcResponse)) => Some(grpcResponse.into_inner()),
            Ok(Err(grpcStatus)) => {
                warn!("call_center RPC 返回错误: {}", grpcStatus);
                None
            }
            Err(_) => {
                warn!("call_center RPC 超时 (>10s)");
                None
            }
        }
    }

    pub fn post_center<R, F, Fut>(rpcCall: F)
    where
        R: Send + 'static,
        F: FnOnce(CenterRpcServiceClient<Channel>) -> Fut + Send + 'static,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>> + Send + 'static,
    {
        let callOrigin = current_origin();
        crate::rpc::grpc_runtime_handle().spawn(scope_origin(callOrigin, async move {
            let _ = Self::call_center(rpcCall).await;
        }));
    }

    pub async fn call_game<R, F, Fut>(gameNodeId: i32, rpcCall: F) -> Option<R>
    where
        F: FnOnce(GameRpcServiceClient<Channel>) -> Fut,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>>,
    {
        let grpcChannel =
            NodeSubscriber::global().get_channel(NodeKind::Game, NodeId(gameNodeId))?;
        let gameClient = Self::game_client(grpcChannel);
        match tokio::time::timeout(DEFAULT_CALL_TIMEOUT, rpcCall(gameClient)).await {
            Ok(Ok(grpcResponse)) => Some(grpcResponse.into_inner()),
            Ok(Err(grpcStatus)) => {
                warn!("call_game(game{}) RPC 返回错误: {}", gameNodeId, grpcStatus);
                None
            }
            Err(_) => {
                warn!("call_game(game{}) RPC 超时 (>10s)", gameNodeId);
                None
            }
        }
    }

    pub fn post_game<R, F, Fut>(gameNodeId: i32, rpcCall: F)
    where
        R: Send + 'static,
        F: FnOnce(GameRpcServiceClient<Channel>) -> Fut + Send + 'static,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>> + Send + 'static,
    {
        let callOrigin = current_origin();
        crate::rpc::grpc_runtime_handle().spawn(scope_origin(callOrigin, async move {
            let _ = Self::call_game(gameNodeId, rpcCall).await;
        }));
    }

    pub fn post_all_game<R, F, Fut>(rpcCall: F)
    where
        R: Send + 'static,
        F: Fn(GameRpcServiceClient<Channel>) -> Fut + Send + Sync + 'static,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>> + Send + 'static,
    {
        let gameNodes = NacosServiceDiscovery::global().get_nodes(NodeKind::Game);
        let sharedRpcCall = std::sync::Arc::new(rpcCall);
        let callOrigin = current_origin();
        for gameNode in gameNodes {
            let rpcCallClone = sharedRpcCall.clone();
            let callOriginClone = callOrigin.clone();
            crate::rpc::grpc_runtime_handle().spawn(scope_origin(callOriginClone, async move {
                let Some(grpcChannel) = NodeSubscriber::global().get_channel_for_node(&gameNode)
                else {
                    return;
                };
                let gameClient = Self::game_client(grpcChannel);
                let _ = tokio::time::timeout(DEFAULT_CALL_TIMEOUT, rpcCallClone(gameClient)).await;
            }));
        }
    }

    pub async fn call_gomoku_room<R, F, Fut>(roomNodeId: i32, rpcCall: F) -> Option<R>
    where
        F: FnOnce(GomokuRoomRpcServiceClient<Channel>) -> Fut,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>>,
    {
        let grpcChannel =
            NodeSubscriber::global().get_channel(NodeKind::Room, NodeId(roomNodeId))?;
        let roomClient = Self::gomoku_room_client(grpcChannel);
        match tokio::time::timeout(DEFAULT_CALL_TIMEOUT, rpcCall(roomClient)).await {
            Ok(Ok(grpcResponse)) => Some(grpcResponse.into_inner()),
            Ok(Err(grpcStatus)) => {
                warn!(
                    "call_gomoku_room(room{}) RPC 返回错误: {}",
                    roomNodeId, grpcStatus
                );
                None
            }
            Err(_) => {
                warn!("call_gomoku_room(room{}) RPC 超时 (>10s)", roomNodeId);
                None
            }
        }
    }

    pub fn post_gomoku_room<R, F, Fut>(roomNodeId: i32, rpcCall: F)
    where
        R: Send + 'static,
        F: FnOnce(GomokuRoomRpcServiceClient<Channel>) -> Fut + Send + 'static,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>> + Send + 'static,
    {
        let callOrigin = current_origin();
        crate::rpc::grpc_runtime_handle().spawn(scope_origin(callOrigin, async move {
            let _ = Self::call_gomoku_room(roomNodeId, rpcCall).await;
        }));
    }

    /// 并发调用全集群全部已注册节点的 DaemonRpcService
    pub async fn call_all_daemon<R, F, Fut>(rpcCall: F) -> Vec<(NodeInfo, Result<R, String>)>
    where
        R: Send + 'static,
        F: Fn(DaemonRpcServiceClient<Channel>) -> Fut + Send + Sync + 'static,
        Fut: Future<Output = Result<tonic::Response<R>, tonic::Status>> + Send + 'static,
    {
        let allNodes = NacosServiceDiscovery::global().get_all_nodes();
        let sharedRpcCall = std::sync::Arc::new(rpcCall);
        let callOrigin = current_origin();
        let mut joinHandles = Vec::with_capacity(allNodes.len());

        for nodeInfo in allNodes {
            let rpcCallClone = sharedRpcCall.clone();
            let callOriginClone = callOrigin.clone();
            joinHandles.push(crate::rpc::grpc_runtime_handle().spawn(scope_origin(callOriginClone, async move {
                let callResult = match NodeSubscriber::global().get_channel_for_node(&nodeInfo) {
                    Some(grpcChannel) => {
                        let daemonClient = Self::daemon_client(grpcChannel);
                        match tokio::time::timeout(
                            DEFAULT_CALL_TIMEOUT,
                            rpcCallClone(daemonClient),
                        )
                        .await
                        {
                            Ok(Ok(grpcResponse)) => Ok(grpcResponse.into_inner()),
                            Ok(Err(grpcStatus)) => Err(grpcStatus.to_string()),
                            Err(_) => Err("RPC 超时".to_string()),
                        }
                    }
                    None => Err("无法建立 gRPC 通道".to_string()),
                };
                (nodeInfo, callResult)
            })));
        }

        let mut callResults = Vec::with_capacity(joinHandles.len());
        for joinHandle in joinHandles {
            if let Ok(resultItem) = joinHandle.await {
                callResults.push(resultItem);
            }
        }
        callResults
    }
}
