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
        let inst = Self::default();
        let _ = inst.inject(container);
        inst
    }

    fn read_memory_mb() -> (i64, i64) {
        let used_mb = read_linux_vm_rss_mb().unwrap_or_else(|| {
            let mut sys = System::new();
            let pid = sysinfo::get_current_pid().ok();
            if let Some(pid) = pid {
                sys.refresh_processes(sysinfo::ProcessesToUpdate::Some(&[pid]), true);
                if let Some(p) = sys.process(pid) {
                    return (p.memory() / (1024 * 1024)) as i64;
                }
            }
            0
        });

        let mut sys = System::new();
        sys.refresh_memory();
        let max_mb = (sys.total_memory() / (1024 * 1024)) as i64;
        (used_mb, max_mb)
    }
}

fn read_linux_vm_rss_mb() -> Option<i64> {
    let status = std::fs::read_to_string("/proc/self/status").ok()?;
    for line in status.lines() {
        if let Some(rest) = line.strip_prefix("VmRSS:") {
            let kb: i64 = rest.split_whitespace().next()?.parse().ok()?;
            return Some(kb / 1024);
        }
    }
    None
}

#[tonic::async_trait]
impl DaemonRpcService for DaemonRpcImpl {
    async fn update_game_time(
        &self,
        request: Request<DaemonUpdateGameTimeAsk>,
    ) -> Result<Response<DaemonUpdateGameTimeAnswer>, Status> {
        let ask = request.into_inner();
        let info = NodeContext::self_node_info();
        let (applied, message) = match self
            .game_time_service
            .apply_local_offset(ask.offset_millis, ask.force_reset)
        {
            Ok(_) => (true, "OK".to_string()),
            Err(err) => (false, err),
        };
        let clock = GameClock::global();
        Ok(Response::new(DaemonUpdateGameTimeAnswer {
            node_kind: info.kind.as_str().to_string(),
            node_id: info.node_id.id(),
            applied,
            current_offset_millis: clock.offset_millis(),
            current_game_time_millis: clock.now_millis(),
            message,
        }))
    }

    async fn node_status(
        &self,
        _request: Request<DaemonNodeStatusAsk>,
    ) -> Result<Response<DaemonNodeStatusAnswer>, Status> {
        let info = NodeContext::self_node_info();
        let clock = GameClock::global();
        let (used_memory_mb, max_memory_mb) = Self::read_memory_mb();
        let cpus = std::thread::available_parallelism()
            .map(|n| n.get() as i32)
            .unwrap_or(1);

        Ok(Response::new(DaemonNodeStatusAnswer {
            node_kind: info.kind.as_str().to_string(),
            node_id: info.node_id.id(),
            process_name: info.process_name.clone(),
            start_instant: info.start_instant,
            system_time_millis: GameClock::system_millis(),
            game_time_millis: clock.now_millis(),
            offset_millis: clock.offset_millis(),
            used_memory_mb,
            max_memory_mb,
            available_processors: cpus,
        }))
    }

    async fn reload_config(
        &self,
        _request: Request<DaemonReloadConfigAsk>,
    ) -> Result<Response<DaemonReloadConfigAnswer>, Status> {
        let info = NodeContext::self_node_info();
        let (ok, message) = match self.config_service.reload().await {
            Ok(_) => (true, "配置热重载成功".to_string()),
            Err(err) => (false, format!("配置热重载失败: {err}")),
        };
        Ok(Response::new(DaemonReloadConfigAnswer {
            node_kind: info.kind.as_str().to_string(),
            node_id: info.node_id.id(),
            ok,
            message,
        }))
    }
}
