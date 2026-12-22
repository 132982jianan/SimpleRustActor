use crate::context::NodeContext;
use crate::di::{Container, Inject, Injectable};
use crate::modules::config::ConfigService;
use crate::modules::game_time::GameTimeService;
use crate::proto::rpc::daemon_rpc_service_server::DaemonRpcService;
use crate::proto::rpc::{
    DaemonNodeStatusAnswer, DaemonNodeStatusAsk, DaemonReloadConfigAnswer, DaemonReloadConfigAsk,
    DaemonUpdateGameTimeAnswer, DaemonUpdateGameTimeAsk,
};
use crate::time::GameClock;
use sysinfo::System;
use tonic::{Request, Response, Status};

/// 全集群节点默认挂载的通用运维 gRPC 实现（通过 #[inject] 自动注入 GameTimeService 与 ConfigService）
#[derive(Default, Injectable)]
pub struct DaemonRpcImpl {
    // 分布式逻辑时钟服务：接收 Insight 的全局逻辑时间偏移广播并立即生效
    #[inject]
    game_time_service: Inject<GameTimeService>,
    // 配置热重载服务：接收 Insight 的 Luban 配置表热刷新指令
    #[inject]
    config_service: Inject<ConfigService>,
}

impl DaemonRpcImpl {
    pub fn from_container(container: &Container) -> Self {
        let daemonInstance = Self::default();
        let _ = daemonInstance.inject(container);
        daemonInstance
    }

    fn read_memory_mb() -> (i64, i64) {
        let usedMemoryMb = read_linux_vm_rss_mb().unwrap_or_else(|| {
            let mut systemMonitor = System::new();
            let currentPidOption = sysinfo::get_current_pid().ok();
            if let Some(currentPid) = currentPidOption {
                systemMonitor
                    .refresh_processes(sysinfo::ProcessesToUpdate::Some(&[currentPid]), true);
                if let Some(currentProcess) = systemMonitor.process(currentPid) {
                    return (currentProcess.memory() / (1024 * 1024)) as i64;
                }
            }
            0
        });

        let mut systemMonitor = System::new();
        systemMonitor.refresh_memory();
        let maxMemoryMb = (systemMonitor.total_memory() / (1024 * 1024)) as i64;
        (usedMemoryMb, maxMemoryMb)
    }
}

fn read_linux_vm_rss_mb() -> Option<i64> {
    let statusContent = std::fs::read_to_string("/proc/self/status").ok()?;
    for lineText in statusContent.lines() {
        if let Some(remainder) = lineText.strip_prefix("VmRSS:") {
            let rssKilobytes: i64 = remainder.split_whitespace().next()?.parse().ok()?;
            return Some(rssKilobytes / 1024);
        }
    }
    None
}

#[tonic::async_trait]
impl DaemonRpcService for DaemonRpcImpl {
    async fn update_game_time(
        &self,
        grpcRequest: Request<DaemonUpdateGameTimeAsk>,
    ) -> Result<Response<DaemonUpdateGameTimeAnswer>, Status> {
        let updateTimeAsk = grpcRequest.into_inner();
        let nodeInfo = NodeContext::self_node_info();
        let (applied, message) = match self
            .game_time_service
            .apply_local_offset(updateTimeAsk.offset_millis, updateTimeAsk.force_reset)
        {
            Ok(_) => (true, "OK".to_string()),
            Err(applyError) => (false, applyError),
        };
        let gameClock = GameClock::global();
        Ok(Response::new(DaemonUpdateGameTimeAnswer {
            node_kind: nodeInfo.kind.as_str().to_string(),
            node_id: nodeInfo.node_id.id(),
            applied,
            current_offset_millis: gameClock.offset_millis(),
            current_game_time_millis: gameClock.now_millis(),
            message,
        }))
    }

    async fn node_status(
        &self,
        _grpcRequest: Request<DaemonNodeStatusAsk>,
    ) -> Result<Response<DaemonNodeStatusAnswer>, Status> {
        let nodeInfo = NodeContext::self_node_info();
        let gameClock = GameClock::global();
        let (usedMemoryMb, maxMemoryMb) = Self::read_memory_mb();
        let availableProcessors = std::thread::available_parallelism()
            .map(|parallelism| parallelism.get() as i32)
            .unwrap_or(1);

        Ok(Response::new(DaemonNodeStatusAnswer {
            node_kind: nodeInfo.kind.as_str().to_string(),
            node_id: nodeInfo.node_id.id(),
            process_name: nodeInfo.process_name.clone(),
            start_instant: nodeInfo.start_instant,
            system_time_millis: GameClock::system_millis(),
            game_time_millis: gameClock.now_millis(),
            offset_millis: gameClock.offset_millis(),
            used_memory_mb: usedMemoryMb,
            max_memory_mb: maxMemoryMb,
            available_processors: availableProcessors,
        }))
    }

    async fn reload_config(
        &self,
        _grpcRequest: Request<DaemonReloadConfigAsk>,
    ) -> Result<Response<DaemonReloadConfigAnswer>, Status> {
        let nodeInfo = NodeContext::self_node_info();
        let (reloadOk, message) = match self.config_service.reload().await {
            Ok(_) => (true, "配置热重载成功".to_string()),
            Err(reloadError) => (false, format!("配置热重载失败: {reloadError}")),
        };
        Ok(Response::new(DaemonReloadConfigAnswer {
            node_kind: nodeInfo.kind.as_str().to_string(),
            node_id: nodeInfo.node_id.id(),
            ok: reloadOk,
            message,
        }))
    }
}
