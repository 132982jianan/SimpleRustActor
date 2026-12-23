use crate::config::{ConfigLoader, NacosConfig};
use crate::context::{NodeContext, NodeKind};
use anyhow::{anyhow, Result};
use nacos_sdk::api::config::{ConfigService, ConfigServiceBuilder};
use nacos_sdk::api::naming::{NamingService, NamingServiceBuilder, ServiceInstance};
use nacos_sdk::api::props::ClientProps;
use once_cell::sync::OnceCell;
use std::sync::Arc;
use std::time::Duration;
use tokio::net::TcpStream;
use tracing::{info, warn};

/// rnacos gRPC 客户端门面（同时提供 Naming 服务注册发现与 Config 配置管理）
pub struct NacosClient {
    config: NacosConfig,
    naming: Arc<dyn NamingService + Send + Sync>,
    config_service: Arc<dyn ConfigService + Send + Sync>,
}

static GLOBAL_NACOS: OnceCell<Arc<NacosClient>> = OnceCell::new();

impl NacosClient {
    pub fn global() -> &'static Arc<Self> {
        GLOBAL_NACOS.get().expect("NacosClient 尚未初始化")
    }

    pub fn try_global() -> Option<&'static Arc<Self>> {
        GLOBAL_NACOS.get()
    }

    /// 等待 rnacos HTTP/gRPC 端口可达并初始化官方 nacos-sdk 客户端（每 5 秒重试）
    pub async fn init() -> Result<Arc<Self>> {
        let nacosConfig = ConfigLoader::load_nacos_config()?;
        let httpTargetAddress = format!("{}:{}", nacosConfig.host, nacosConfig.port);
        let grpcTargetAddress = format!("{}:{}", nacosConfig.host, nacosConfig.grpc_port());

        loop {
            let httpReachable = tokio::time::timeout(
                Duration::from_secs(2),
                TcpStream::connect(&httpTargetAddress),
            )
            .await
            .map(|connectResult| connectResult.is_ok())
            .unwrap_or(false);
            let grpcReachable = tokio::time::timeout(
                Duration::from_secs(2),
                TcpStream::connect(&grpcTargetAddress),
            )
            .await
            .map(|connectResult| connectResult.is_ok())
            .unwrap_or(false);
            if httpReachable && grpcReachable {
                break;
            }
            warn!(
                "等待 rnacos 可达 (http={} ok={}, grpc={} ok={})，5 秒后重试...",
                httpTargetAddress, httpReachable, grpcTargetAddress, grpcReachable
            );
            tokio::time::sleep(Duration::from_secs(5)).await;
        }

        let namespaceValue = if nacosConfig.namespace == "public" {
            "".to_string()
        } else {
            nacosConfig.namespace.clone()
        };

        let namingProperties = ClientProps::new()
            .server_addr(nacosConfig.server_addr())
            .namespace(namespaceValue.clone())
            .app_name(NodeContext::process_name().to_string());
        let namingService = NamingServiceBuilder::new(namingProperties)
            .build()
            .map_err(|buildError| anyhow!("初始化 Nacos NamingService 失败: {buildError:?}"))?;

        let configProperties = ClientProps::new()
            .server_addr(nacosConfig.server_addr())
            .namespace(namespaceValue)
            .app_name(NodeContext::process_name().to_string());
        let configService = ConfigServiceBuilder::new(configProperties)
            .build()
            .map_err(|buildError| anyhow!("初始化 Nacos ConfigService 失败: {buildError:?}"))?;

        let nacosClient = Arc::new(Self {
            config: nacosConfig,
            naming: Arc::new(namingService),
            config_service: Arc::new(configService),
        });
        let _ = GLOBAL_NACOS.set(nacosClient.clone());
        info!(
            "NacosClient 初始化完成: server={}, group={}",
            nacosClient.config.server_addr(),
            nacosClient.config.group
        );
        Ok(nacosClient)
    }

    pub fn server_addr(&self) -> String {
        self.config.server_addr()
    }

    pub fn group(&self) -> &str {
        &self.config.group
    }

    pub fn naming(&self) -> &Arc<dyn NamingService + Send + Sync> {
        &self.naming
    }

    pub async fn get_config(&self, dataId: &str) -> Option<String> {
        match self
            .config_service
            .get_config(dataId.to_string(), self.config.group.clone())
            .await
        {
            Ok(configResponse) => Some(configResponse.content().to_string()),
            Err(_) => None,
        }
    }

    pub async fn publish_config(&self, dataId: &str, content: &str) {
        if let Err(publishError) = self
            .config_service
            .publish_config(
                dataId.to_string(),
                self.config.group.clone(),
                content.to_string(),
                Some("yaml".to_string()),
            )
            .await
        {
            warn!(
                "发布默认配置 {} 到 Nacos 失败（可忽略）: {:?}",
                dataId, publishError
            );
        }
    }

    fn current_service_instance(&self) -> ServiceInstance {
        let nodeInfo = NodeContext::self_node_info();
        ServiceInstance {
            ip: nodeInfo.private_ip.clone(),
            port: nodeInfo.private_rpc_port,
            weight: 1.0,
            healthy: true,
            enabled: true,
            ephemeral: true,
            cluster_name: Some("DEFAULT".to_string()),
            service_name: Some(nodeInfo.kind.service_name().to_string()),
            metadata: nodeInfo.to_nacos_metadata(),
            ..Default::default()
        }
    }

    pub async fn register_current_node(&self) -> Result<()> {
        let nodeInfo = NodeContext::self_node_info();
        let serviceInstance = self.current_service_instance();
        self.naming
            .register_instance(
                nodeInfo.kind.service_name().to_string(),
                Some(self.config.group.clone()),
                serviceInstance,
            )
            .await
            .map_err(|registerError| anyhow!("向 Nacos 注册节点失败: {registerError:?}"))?;
        info!(
            "已向 rnacos 注册当前节点: {} ({}:{})",
            nodeInfo.process_name, nodeInfo.private_ip, nodeInfo.private_rpc_port
        );
        Ok(())
    }

    pub async fn deregister_current_node(&self) {
        let Some(nodeInfo) = NodeContext::try_self_node_info() else {
            return;
        };
        let serviceInstance = self.current_service_instance();
        if let Err(deregisterError) = self
            .naming
            .deregister_instance(
                nodeInfo.kind.service_name().to_string(),
                Some(self.config.group.clone()),
                serviceInstance,
            )
            .await
        {
            warn!("摘除 rnacos 节点注册失败: {:?}", deregisterError);
        } else {
            info!("已从 rnacos 摘除节点注册: {}", nodeInfo.process_name);
        }
    }

    pub async fn get_instances(&self, nodeKind: NodeKind) -> Result<Vec<ServiceInstance>> {
        self.naming
            .get_all_instances(
                nodeKind.service_name().to_string(),
                Some(self.config.group.clone()),
                vec![],
                false,
            )
            .await
            .map_err(|fetchError| anyhow!("拉取 {:?} 实例列表失败: {fetchError:?}", nodeKind))
    }
}
