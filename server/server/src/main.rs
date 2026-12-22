#![allow(non_snake_case)]

use anyhow::Result;
use center::center_start::CenterStart;
use clap::Parser;
use common::context::{NodeId, NodeKind};
use game::game_start::GameStart;
use insight::insight_start::InsightStart;
use portal::portal_start::PortalStart;
use room::room_start::RoomStart;

/// SimpleRustActor 统一多节点启动入口（通过 --kind 与 --id 启动五类节点之一）
#[derive(Parser, Debug)]
#[command(name = "simple-rust-actor", about = "SimpleRustActor 分布式五子棋服务端")]
struct Cli {
    /// 节点类型：portal | game | center | room | insight
    #[arg(long)]
    kind: String,

    /// 节点编号（默认 1，端口按 id - 1 自动递增）
    #[arg(long, default_value_t = 1)]
    id: i32,
}

async fn wait_shutdown_signal() {
    #[cfg(unix)]
    {
        use tokio::signal::unix::{signal, SignalKind};
        let mut sigtermSignal =
            signal(SignalKind::terminate()).expect("注册 SIGTERM 信号监听失败");
        let mut sigintSignal =
            signal(SignalKind::interrupt()).expect("注册 SIGINT 信号监听失败");
        tokio::select! {
            _ = sigtermSignal.recv() => { tracing::info!("收到 SIGTERM 信号，开始优雅停机..."); }
            _ = sigintSignal.recv() => { tracing::info!("收到 SIGINT 信号，开始优雅停机..."); }
        }
    }
    #[cfg(not(unix))]
    {
        let _ = tokio::signal::ctrl_c().await;
        tracing::info!("收到 Ctrl+C 信号，开始优雅停机...");
    }
}

#[tokio::main]
async fn main() -> Result<()> {
    let commandLine = Cli::parse();
    let nodeKind: NodeKind = commandLine
        .kind
        .parse()
        .map_err(|parseError: String| anyhow::anyhow!(parseError))?;
    let nodeId = NodeId::new(commandLine.id);

    match nodeKind {
        NodeKind::Portal => PortalStart::run(nodeId, wait_shutdown_signal()).await,
        NodeKind::Game => GameStart::run(nodeId, wait_shutdown_signal()).await,
        NodeKind::Center => CenterStart::run(nodeId, wait_shutdown_signal()).await,
        NodeKind::Room => RoomStart::run(nodeId, wait_shutdown_signal()).await,
        NodeKind::Insight => InsightStart::run(nodeId, wait_shutdown_signal()).await,
    }
}
