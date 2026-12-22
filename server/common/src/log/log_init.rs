use once_cell::sync::OnceCell;
use std::path::PathBuf;
use tracing_appender::non_blocking::WorkerGuard;
use tracing_subscriber::layer::SubscriberExt;
use tracing_subscriber::util::SubscriberInitExt;
use tracing_subscriber::{fmt, EnvFilter};

static FILE_GUARD: OnceCell<WorkerGuard> = OnceCell::new();

/// 初始化 tracing 控制台与滚动文件日志（定向 `../logs/<processName>.log`）
pub fn init_logging(processName: &str) {
    let environmentFilter = EnvFilter::try_from_default_env()
        .unwrap_or_else(|_| EnvFilter::new("info,nacos_sdk=warn,h2=warn,hyper=warn,tower=warn"));

    let logDirectory = PathBuf::from("../logs");
    let _ = std::fs::create_dir_all(&logDirectory);
    let fileAppender = tracing_appender::rolling::daily(&logDirectory, format!("{processName}.log"));
    let (nonBlockingWriter, workerGuard) = tracing_appender::non_blocking(fileAppender);
    let _ = FILE_GUARD.set(workerGuard);

    let consoleLayer = fmt::layer()
        .with_target(true)
        .with_thread_ids(false)
        .with_ansi(false);
    let fileLayer = fmt::layer()
        .with_writer(nonBlockingWriter)
        .with_target(true)
        .with_ansi(false);

    let _ = tracing_subscriber::registry()
        .with(environmentFilter)
        .with(consoleLayer)
        .with(fileLayer)
        .try_init();
}
