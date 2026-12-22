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
    /// 从 DI 容器装配依赖并构造通用运维 RPC 实例
    pub fn from_container(container: &Container) -> Self {
        let daemonInstance = Self::default();
        let _ = daemonInstance.inject(container);
        daemonInstance
    }

    /// 采集当前进程已用物理内存与宿主机总内存（单位 MB）
    fn read_memory_mb() -> (i64, i64) {
        // 1. 优先读取 Linux /proc/self/status VmRSS，失败时回退 sysinfo 采集进程内存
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

        // 2. 刷新并读取宿主机物理总内存，换算为 MB 返回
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
    /// 受理全局逻辑时钟偏移更新请求并返回当前时钟状态
    async fn update_game_time(
        &self,
        grpcRequest: Request<DaemonUpdateGameTimeAsk>,
    ) -> Result<Response<DaemonUpdateGameTimeAnswer>, Status> {
        // 1. 调用 GameTimeService 应用逻辑时间偏移量并记录执行结果
        let updateTimeAsk = grpcRequest.into_inner();
        let nodeInfo = NodeContext::self_node_info();
        let (applied, message) = match self
            .game_time_service
            .apply_local_offset(updateTimeAsk.offset_millis, updateTimeAsk.force_reset)
        {
            Ok(_) => (true, "OK".to_string()),
            Err(applyError) => (false, applyError),
        };
        // 2. 采集当前节点时钟状态并组装 RPC 应答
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

    /// 受理节点运行状态巡检请求，返回时钟、内存与 CPU 核数指标
    async fn node_status(
        &self,
        _grpcRequest: Request<DaemonNodeStatusAsk>,
    ) -> Result<Response<DaemonNodeStatusAnswer>, Status> {
        // 1. 采集本节点身份、逻辑时钟、内存占用与可用 CPU 核数
        let nodeInfo = NodeContext::self_node_info();
        let gameClock = GameClock::global();
        let (usedMemoryMb, maxMemoryMb) = Self::read_memory_mb();
        let availableProcessors = std::thread::available_parallelism()
            .map(|parallelism| parallelism.get() as i32)
            .unwrap_or(1);

        // 2. 组装节点运行状态巡检应答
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

    /// 受理 Luban 策划配置表热重载请求并返回执行结果
    async fn reload_config(
        &self,
        _grpcRequest: Request<DaemonReloadConfigAsk>,
    ) -> Result<Response<DaemonReloadConfigAnswer>, Status> {
        // 1. 调用 ConfigService 执行 Luban 策划表原子热重载并组装节点应答
        let nodeInfo = NodeContext::self_node_info();
        let (reloadOk, message) = match self.config_service.reload().await {
            Ok(_) => (true, "配置热重载成功".to_string()),
            Err(reloadError) => (false, format!("配置热重载失败: {reloadError}")),
        };
        // 2. 返回热重载成功标记与提示信息
        Ok(Response::new(DaemonReloadConfigAnswer {
            node_kind: nodeInfo.kind.as_str().to_string(),
            node_id: nodeInfo.node_id.id(),
            ok: reloadOk,
            message,
        }))
    }
}
