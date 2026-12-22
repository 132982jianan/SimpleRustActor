use once_cell::sync::Lazy;
use std::sync::atomic::{AtomicUsize, Ordering};
use tokio::runtime::{Builder, Handle, Runtime};

static GRPC_RUNTIME: Lazy<Runtime> = Lazy::new(|| {
    let workerCount = std::thread::available_parallelism()
        .map(|parallelism| parallelism.get())
        .unwrap_or(4)
        .max(4);
    let threadIndex = AtomicUsize::new(1);
    Builder::new_multi_thread()
        .worker_threads(workerCount)
        .enable_all()
        .thread_name_fn(move || {
            format!(
                "grpc-worker-{}",
                threadIndex.fetch_add(1, Ordering::Relaxed)
            )
        })
        .build()
        .expect("创建独立 gRPC Tokio Runtime 失败")
});

/// 获取独立的 gRPC 专用 Tokio Runtime 句柄（线程名 grpc-worker-*），与业务 Actor Runtime 物理隔离
pub fn grpc_runtime_handle() -> &'static Handle {
    GRPC_RUNTIME.handle()
}

#[cfg(test)]
mod tests {
    use super::grpc_runtime_handle;
    use crate::actor::{ActorContext, ActorGroup, ActorId};
    use crate::proto::rpc::{DaemonNodeStatusAnswer, DaemonNodeStatusAsk};
    use std::fmt;
    use std::sync::{Arc, Mutex};

    #[derive(Clone, Debug, PartialEq, Eq, Hash)]
    struct TestActorId(String);

    impl fmt::Display for TestActorId {
        fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
            write!(formatter, "TestActor({})", self.0)
        }
    }

    impl ActorId for TestActorId {
        fn actor_type_name() -> &'static str {
            "TestActor"
        }
    }

    #[derive(Default)]
    struct TestActorState;

    /// 验证独立 gRPC Runtime 与业务 Actor Runtime 线程物理隔离
    #[tokio::test(flavor = "multi_thread", worker_threads = 2)]
    async fn grpc_runtime_is_isolated_from_actor_runtime() {
        // 1. 初始化测试节点身份与 ActorGroup，并注册记录运行线程名的测试处理器
        crate::context::NodeContext::init_identity(
            crate::context::NodeKind::Game,
            crate::context::NodeId::new(1),
        );
        let actorGroup = ActorGroup::<TestActorId, TestActorState>::new();
        let actorThreadName = Arc::new(Mutex::new(String::new()));
        let capturedActorThread = actorThreadName.clone();

        actorGroup.register_handler(
            true,
            true,
            move |_actorContext: &mut ActorContext<TestActorId, TestActorState>,
                  _ask: DaemonNodeStatusAsk,
                  _spawning: bool| {
                let captured = capturedActorThread.clone();
                Box::pin(async move {
                    let currentName = std::thread::current()
                        .name()
                        .unwrap_or_default()
                        .to_string();
                    *captured.lock().unwrap() = currentName;
                    Ok(DaemonNodeStatusAnswer {
                        node_id: 1,
                        ..Default::default()
                    })
                })
            },
        );

        // 2. 在独立 gRPC Runtime 上投递 Actor 调用并采集两边线程名
        let groupForGrpc = actorGroup.clone();
        let grpcThreadName = grpc_runtime_handle()
            .spawn(async move {
                let grpcName = std::thread::current()
                    .name()
                    .unwrap_or_default()
                    .to_string();
                let answer: Option<DaemonNodeStatusAnswer> = groupForGrpc
                    .call_proto(
                        TestActorId("t1".to_string()),
                        DaemonNodeStatusAsk::default(),
                        None,
                    )
                    .await;
                assert_eq!(answer.map(|res| res.node_id), Some(1));
                grpcName
            })
            .await
            .expect("gRPC runtime task failed");

        // 3. 断言调用方运行在 grpc-worker-* 线程且 Actor 运行在业务 Runtime 线程
        let recordedActorThread = actorThreadName.lock().unwrap().clone();
        assert!(
            grpcThreadName.starts_with("grpc-worker-"),
            "期望 gRPC 运行在 grpc-worker-* 线程，实际: {grpcThreadName}"
        );
        assert!(
            !recordedActorThread.starts_with("grpc-worker-"),
            "期望由 gRPC 触发创建的 Actor 仍运行在业务 Runtime 线程，实际: {recordedActorThread}"
        );
    }
}
