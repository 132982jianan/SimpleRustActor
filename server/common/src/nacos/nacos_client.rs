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
        let cfg = ConfigLoader::load_nacos_config()?;
        let http_target = format!("{}:{}", cfg.host, cfg.port);
        let grpc_target = format!("{}:{}", cfg.host, cfg.grpc_port());

        loop {
            let ok_http = tokio::time::timeout(Duration::from_secs(2), TcpStream::connect(&http_target))
                .await
                .map(|r| r.is_ok())
                .unwrap_or(false);
            let ok_grpc = tokio::time::timeout(Duration::from_secs(2), TcpStream::connect(&grpc_target))
                .await
                .map(|r| r.is_ok())
                .unwrap_or(false);
            if ok_http && ok_grpc {
                break;
            }
            warn!(
                "等待 rnacos 可达 (http={} ok={}, grpc={} ok={})，5 秒后重试...",
                http_target, ok_http, grpc_target, ok_grpc
            );
            tokio::time::sleep(Duration::from_secs(5)).await;
        }

        let ns = if cfg.namespace == "public" {
            "".to_string()
        } else {
            cfg.namespace.clone()
        };

        let props_naming = ClientProps::new()
            .server_addr(cfg.server_addr())
            .namespace(ns.clone())
            .app_name(NodeContext::process_name().to_string());
        let naming = NamingServiceBuilder::new(props_naming)
            .build()
            .map_err(|e| anyhow!("初始化 Nacos NamingService 失败: {e:?}"))?;

        let props_config = ClientProps::new()
            .server_addr(cfg.server_addr())
            .namespace(ns)
            .app_name(NodeContext::process_name().to_string());
        let config_service = ConfigServiceBuilder::new(props_config)
            .build()
            .map_err(|e| anyhow!("初始化 Nacos ConfigService 失败: {e:?}"))?;

        let client = Arc::new(Self {
            config: cfg,
            naming: Arc::new(naming),
            config_service: Arc::new(config_service),
        });
        let _ = GLOBAL_NACOS.set(client.clone());
        info!(
            "NacosClient 初始化完成: server={}, group={}",
            client.config.server_addr(),
            client.config.group
        );
        Ok(client)
    }

    pub fn group(&self) -> &str {
        &self.config.group
    }

    pub fn naming(&self) -> &Arc<dyn NamingService + Send + Sync> {
        &self.naming
    }

    pub async fn get_config(&self, data_id: &str) -> Option<String> {
        match self
            .config_service
            .get_config(data_id.to_string(), self.config.group.clone())
            .await
        {
            Ok(resp) => Some(resp.content().to_string()),
            Err(_) => None,
        }
    }

    pub async fn publish_config(&self, data_id: &str, content: &str) {
        if let Err(err) = self
            .config_service
            .publish_config(
                data_id.to_string(),
                self.config.group.clone(),
                content.to_string(),
                Some("yaml".to_string()),
            )
            .await
        {
            warn!("发布默认配置 {} 到 Nacos 失败（可忽略）: {:?}", data_id, err);
        }
    }

    fn current_service_instance(&self) -> ServiceInstance {
        let info = NodeContext::self_node_info();
        ServiceInstance {
            ip: info.private_ip.clone(),
            port: info.private_rpc_port,
            weight: 1.0,
            healthy: true,
            enabled: true,
            ephemeral: true,
            cluster_name: Some("DEFAULT".to_string()),
            service_name: Some(info.kind.service_name().to_string()),
            metadata: info.to_nacos_metadata(),
            ..Default::default()
        }
    }

    pub async fn register_current_node(&self) -> Result<()> {
        let info = NodeContext::self_node_info();
        let inst = self.current_service_instance();
        self.naming
            .register_instance(
                info.kind.service_name().to_string(),
                Some(self.config.group.clone()),
                inst,
            )
            .await
            .map_err(|e| anyhow!("向 Nacos 注册节点失败: {e:?}"))?;
        info!(
            "已向 rnacos 注册当前节点: {} ({}:{})",
            info.process_name, info.private_ip, info.private_rpc_port
        );
        Ok(())
    }

    pub async fn deregister_current_node(&self) {
        let Some(info) = NodeContext::try_self_node_info() else {
            return;
        };
        let inst = self.current_service_instance();
        if let Err(err) = self
            .naming
            .deregister_instance(
                info.kind.service_name().to_string(),
                Some(self.config.group.clone()),
                inst,
            )
            .await
        {
            warn!("摘除 rnacos 节点注册失败: {:?}", err);
        } else {
            info!("已从 rnacos 摘除节点注册: {}", info.process_name);
        }
    }

    pub async fn get_instances(&self, kind: NodeKind) -> Result<Vec<ServiceInstance>> {
        self.naming
            .get_all_instances(
                kind.service_name().to_string(),
                Some(self.config.group.clone()),
                vec![],
                false,
            )
            .await
            .map_err(|e| anyhow!("拉取 {:?} 实例列表失败: {e:?}", kind))
    }
}
