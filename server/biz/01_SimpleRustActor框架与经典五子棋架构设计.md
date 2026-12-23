# 01. SimpleRustActor 分布式 Actor 框架与经典五子棋架构设计共识

> **文档状态**：待审核（编码前研发共识）  
> **参考蓝本**：`E:\03_my_github\SimpleKtActor`（目录结构、五类节点拓扑、组合式 Actor 并发语义、线协议、配置表与部署体验）  
> **业务范围**：不做其它子游戏与复杂社交子系统，聚焦**经典五子棋完整业务闭环** + **1:1 复刻周边工程生态**（`server/`、`protobuf/`、`excel/`、`client_vue/`、`insight_web/`、`deploy/`）

---

## 1. 设计目标与范围边界

### 1.1 明确包含（In Scope）

| 维度 | 共识内容 |
| --- | --- |
| **核心框架** | 自研基于 Tokio 的组合式 Protobuf Actor 框架，完整对齐 Kotlin 版 `ActorId / ActorState / ActorContext / ActorGroup / ActorManager` 与 `proto_spawn / proto_request / proto_request_spawn`、`call_proto / post_proto / broadcast_proto / finalize_proto` 语义 |
| **五类节点拓扑** | `portal`（入口服）、`game`（逻辑与接入服，默认 2 节点）、`center`（匹配与房间路由服，唯一）、`room`（纯内存五子棋对局服，默认 2 节点）、`insight`（分布式时钟/集群巡检/热重载运维服，唯一） |
| **基础设施栈** | `qingpan/rnacos:stable`（Rust 版 Nacos，gRPC `:9848` + HTTP `:8848` + Web `:10848`）、`MongoDB 5.0.14`、`Redis 7.0.15`、Docker Compose 全容器化构建与一键有序启停 |
| **核心业务闭环** | 登录 / 1 服选服 / 跨服 MongoDB 原子占位互踢；五子棋 15×15 无禁手匹配、落子、认输、求和、纯内存不断线判负重连、房间聊天（近 50 条）、72 逻辑小时终局棋谱回放；玩家豆子（初始 1000）与竞技积分（初始 1000）；双维度排行榜（积分榜 / 豆子榜，Redis ZSet）；基础商城（免费每日领豆 + 模拟购豆，按上海逻辑日限购） |
| **1:1 工程生态** | `server/`（Cargo Workspace 含 `robot` 压测/验收客户端）、`protobuf/`（客户端与 RPC 协议 + 前端静态导出脚本）、`excel/`（自包含 Luban 4.11.0，支持 `rust-json` + `typescript-json` 与 Docker `.NET 8` 自动兜底）、`client_vue/`（Vue 3 五子棋大厅与棋盘）、`insight_web/`（Vue 3 分布式时钟与巡检面板）、`deploy/`（Docker 构建运行、`.env` 强校验、`start.bat` / `stop.bat`） |

### 1.2 明确排除（Out of Scope）

- 不做斗地主、麻将、捕鱼、5v5 MOBA、球球大作战、SLG 等其它子游戏；
- 不做通用道具背包（`Item`）、世界聊天/好友私聊、好友系统、公会系统、邮件系统（含 Insight GM 邮件发放）、日常/周常任务、运营活动与拍卖行；
- 玩家经济资产直接使用 `DbPlayer.beans`（欢乐豆）与 `DbPlayer.score`（竞技积分），不引入背包抽象层。

---

## 2. Kotlin 版 ↔ Rust 版全量技术栈与架构设计对照表

本节明确 `SimpleKtActor` 中每一项基础设施、并发机制、网络协议与工具链在 `SimpleRustActor` 中的一一对应方案。

### 2.1 运行时、并发与 Actor 框架

| 架构模块 | Kotlin 版（`SimpleKtActor`） | Rust 版（`SimpleRustActor`） | 对齐说明与关键差异 |
| --- | --- | --- | --- |
| 异步运行时 | `kotlinx-coroutines` + `Dispatcher.Actor` / `Dispatcher.Scheduler` | `tokio`（`full` features，多线程 Work-Stealing Runtime） | 业务 Actor、gRPC、WS、DB、定时调度全部原生 `async/.await`，禁止在异步上下文中调用阻塞 I/O 或 `block_on` |
| Actor 串行隔离 | `Channel` 邮箱 + `Dispatcher.Actor.limitedParallelism(1)` | 每个 Actor 独立 `tokio::spawn` 任务 + `tokio::sync::mpsc::unbounded_channel` 邮箱，任务循环独占 `Option<S>`（`&mut S`） | Rust 借用检查器在编译期静态保证单 Actor 状态零数据竞争；handler 内 `.await` 期间顺序消费下一条消息，与 KT 语义 100% 一致 |
| Actor 实例注册表 | `ActorGroup`（`ConcurrentHashMap<ActorId, Actor>`） | `ActorGroup<Id, S>`（`dashmap::DashMap<Id, ActorHandle>` + `AtomicBool` 停服拒建标志） | 利用 `DashMap::entry` 保证同一 `ActorId` 全局原子创建，避免竞态双建 |
| Actor 消息原语 | `protoSpawn` / `protoRequest` / `protoRequestSpawn`（Protobuf 反射按 Class 分发） | `proto_spawn` / `proto_request` / `proto_request_spawn`（按 `TypeId` 注册强类型异步闭包，启动期校验 `Ask`/`Answer` 命名与去重） | 保持一等公民 Protobuf 体验；支持 `post_proto_with_initial_state`（仅限 `proto_spawn`，如 `SessionActor` 持有 WS 发送句柄） |
| Actor 调用原语 | `callProto` / `postProto` / `broadcastProto` / `finalizeProto` | `call_proto`（内置 `oneshot::channel` 等待回包）/ `post_proto` / `broadcast_proto` / `finalize_proto`（拒建 → 广播停服消息 → `JoinHandle` 排空） | Actor 关闭时排空邮箱残留消息并向等待者返回 `ActorError::NotFound`，`call_proto` 统一收敛返回 `Option<Answer>`（不存在或已关闭返回 `None`），防止死等 |
| 依赖注入与生命周期 | `ClassScanUtil`（Reflections 反射扫描）+ `IService` + `SingletonFactory` + `ServiceLifecycle` | `Service` trait（`order / on_init / on_after_init / on_shutdown`）+ `ServiceRegistry`（`TypeId -> Arc<dyn Any + Send + Sync>`）+ `ServiceLifecycle` + 各节点 `XxxStart` 显式模块注册 | Rust 无 JVM 反射，采用显式注册表替代类路径扫描：零链接裁剪风险、编译期校验清晰，同时完整保留三阶段生命周期与逆序优雅停机 |

### 2.2 集群发现、跨进程 RPC 与网络接入

| 架构模块 | Kotlin 版（`SimpleKtActor`） | Rust 版（`SimpleRustActor`） | 对齐说明与关键差异 |
| --- | --- | --- | --- |
| 服务注册与配置中心 | `Nacos 3.1.0`（Java）+ `nacos-client` | **`qingpan/rnacos:stable`**（Rust）+ 官方 `nacos-sdk` crate（`naming` + `config` features，gRPC `:9848`） | `rnacos` 轻量低内存且原生兼容 Nacos v2 gRPC 协议；支持节点实时变更推送与配置拉取 |
| 节点发现与负载均衡 | `NacosClient` + `NacosServiceDiscovery`（`getNodes` / `chooseRoundRobin` / `chooseSingle` / `subscribe`） | `NacosClient` + `NacosServiceDiscovery`（`ArcSwap` / `DashMap` 缓存健康节点快照 + 原子轮询计数 + 变更回调订阅） | `NodeInfo` 元数据字段（`kind/node_id/private_ip/private_rpc_port/public_ip/public_ws_port/public_http_port/port_offset/start_instant/process_name`）完全对齐 |
| 跨进程 gRPC | `grpc-java` + `grpc-kotlin` + `protobuf-java` | `tonic` + `prost` + `tonic-build` + `tonic-health` + `tonic-reflection` | `build.rs` 直接编译 `../../protobuf/client` 与 `../../protobuf/rpc`；默认 16MB 帧上限与 HTTP/2 KeepAlive（30s/10s） |
| 跨进程调用门面 | `Cluster`（`call*` / `post*` / `callAllDaemon` / `postAllGame`）+ `NodeSubscriber`（`ManagedChannel` 池） | `Cluster`（`call_center` / `post_center` / `call_game` / `post_game` / `post_all_game` / `call_gomoku_room` / `post_gomoku_room` / `call_all_daemon`）+ `NodeSubscriber`（`tonic::transport::Channel` 连接池） | `start_instant` 或地址变更时懒重建通道；`call*` 默认 10s 超时并返回 `Option<R>`；`post*` 在独立后台任务发射并自动透传 `CallOrigin` |
| RPC 服务端基座 | `RpcServer`（`NOT_SERVING` → `markReady()`、自动挂 `DaemonRpcImpl` / 健康检查 / 反射 / 日志与来源拦截器） | `RpcServer`（`tower` 中间件实现就绪闸门 `AtomicBool`、`x-source-origin` 提取、耗时日志；自动挂载 `DaemonRpcService`、`tonic-health`、`tonic-reflection`） | 在 `mark_ready()` 之前拦截除健康检查与反射外的全部业务 RPC，返回 `UNAVAILABLE` |
| Game WebSocket 接入 | Netty（`WebSocketServerProtocolHandler("/ws")` + `ReadTimeout(30s)/WriteTimeout(20s)` + `ProtobufVarint32` + `CryptServerCodec` + `ClientMsg`） | `axum` + `tokio-tungstenite`（`/ws` 二进制帧）+ `prost` `varint32` 拆包/封包 + `tokio::time::timeout`（读 30s / 写 20s）+ `CryptSession`（`rsa` + `spki` + `aes` + `ecb` + `Pkcs7`） | **100% 线协议兼容**：客户端首包发 X.509 DER RSA 公钥 → 服务端随机 128-bit AES 密钥以 `RSA/ECB/PKCS1Padding` 回写 → 握手成功后才发 `SessionConnectedAsk` 创建 `SessionActor` → 后续全帧 `AES/ECB/PKCS5Padding`（注：16 字节块下 PKCS7 与 PKCS5 字节级等价） |
| 客户端请求分发 | `AbsPlayerRequestHandler<Owner, Request>` + `PlayerRequestRegistry`（三阶段 Owner + 启动期防重防漏校验） | `PlayerRequestHandler` trait（枚举阶段 `Session` / `Account` / `Player`）+ `PlayerRequestRegistry`（启动期遍历 `MsgId` 全部奇数请求号，强制校验零重复、零遗漏） | 缺失任意奇数 `MsgId` Handler 或重复注册均直接阻断 `game` 节点启动 |
| HTTP 接入（Portal / Insight） | `Ktor` Netty + `@HttpEndpoint` + `@Resource` + `IResourceHandler` + `HttpHandlerRegistry` | `axum` + `tower-http`（CORS / `Cache-Control: no-store`）+ 类型化 `HttpController` 注册器 + 重复路由启动校验 + 统一 `[HTTP]`/`[HTTP-ERR]` 日志中间件 | 保持每个 HTTP 接口独立放入 `modules/<领域>/controller/`；自动注入 `CallOrigin` 与 4096 字符报文截断日志 |

### 2.3 存储、配置、时钟与观测体系

| 架构模块 | Kotlin 版（`SimpleKtActor`） | Rust 版（`SimpleRustActor`） | 对齐说明与关键差异 |
| --- | --- | --- | --- |
| MongoDB 持久层 | `mongodb-driver-kotlin-coroutine` + `:bson-kotlinx` + `DbDocument` + `DbCollection` + `Db` + `GlobalDb` | `mongodb` 官方异步驱动 + `bson`（`bson::DateTime` 存时间点与上海业务日 UTC 零点）+ `DbDocument` trait + `DbCollection<Id, Data>` + `Db` + `GlobalDb` | 完整保留无锁原子原语：`insert` 主键冲突（11000）返回 `Ok(false)`、`replace`、`set_once`、`inc`、`find_one_null_and_update`（跨服账号占位）、`find_one_and_update`（过期占位清理） |
| Redis 缓存层 | `Lettuce` 协程 + `RedisKeyEnum`（启动查重）+ `RedisManager` | `redis` crate（`tokio-comp` + `aio::ConnectionManager` 自动重连多路复用）+ `RedisKey` 枚举（启动查重）+ `RedisManager` | **硬性对齐**：严禁在业务中使用 Redis 分布式锁与 Lua 脚本；`SET NX EX` 锁仅限 `GameTimeOffsetManager` 运维调时 |
| 分布式发号器 | `IdService`（`DbGlobal.seq` 原子自增 + `PlayerId` 分区码）+ `IdGroup`（`AtomicLong` 内存 64 位发号） | `IdService`（`Db.db_global.inc` + 相同 `PlayerId` 编码公式）+ `IdGroup`（`AtomicU64::fetch_add`，`[10bit group \| 41bit ts \| 12bit seq]`） | 保障玩家 ID、房间 ID、回放 ID 跨重启严格不复用；会话 ID 与房间聊天 ID 零 DB 往返 |
| 分层配置加载 | `ConfigLoader`（`kaml` YAML：Env > Nacos > `../conf/` > classpath） | `ConfigLoader`（`serde_yaml`：Env > Nacos > `../conf/` > `conf/` > `include_str!` 二进制内置兜底） | `nacos.yml` 本地读取，其余 `net.yml` / `mongo.yml` / `redis.yml` 优先拉取 Nacos 并自动发布默认模板 |
| Luban 策划表与热重载 | `Luban 4.11.0`（`-c java-json`）+ `ConfigService` + `ConfigManager`（`Mutex` + 失败回滚）+ `IConfigModule`（`@Volatile` 快照） | `Luban 4.11.0`（`-c rust-json` 导出独立 `cfg` crate）+ `ConfigService` + `ConfigManager`（`tokio::sync::Mutex` + 原子解析失败回滚）+ `ConfigModule` trait + `arc_swap::ArcSwap<T>` 无锁快照 | `excel/导出配置.bat` 优先调用本机 `dotnet`，无 `dotnet` 时自动通过 Docker `dotnet:8.0` 运行自包含 `Luban.dll`；支持 Insight 全集群热重载 |
| 进程内事件总线 | `EventService`（同协程顺序 `suspend` 分发、防重复订阅、可选故障隔离回调） | `EventService`（按 `TypeId` 注册强类型异步监听器，在同一 `PlayerActor` 任务内顺序 `.await` 执行，防重复订阅，支持 `on_listener_failure` 隔离） | 不跨线程不破坏 Actor 串行语义；用于登录初始化、模块数据同步、跨天刷新等跨领域解耦 |
| 分布式逻辑时钟 | `GameClock`（`AtomicLong` 偏移 + `Asia/Shanghai` + `IGameTimeListener` + `CONFLATED Channel`） | `GameClock`（`AtomicI64` 偏移 + `chrono` & `chrono-tz` `Asia/Shanghai` + `GameTimeListener` + `tokio::sync::watch` 合并唤醒） | 常规调时禁止回退，Insight 重置操作清零偏移；全服统一用逻辑时钟，物理时钟仅用于监控耗时、连接超时与跨服过期占位 |
| 日志与全链路追踪 | `Log4j2`（`../logs/<processName>.log` 滚动）+ `MsgLog` + `CallOriginContext`（`ThreadContextElement`） | `tracing` + `tracing-subscriber` + `tracing-appender`（滚动文件 `../logs/<processName>.log` + 控制台）+ `MsgLog` target（`client_msg`/`http_msg`/`rpc_msg`/`actor_msg`）+ `tokio::task_local!` `CALL_ORIGIN` | 自动在 Actor 循环、HTTP 中间件、gRPC `x-source-origin` 与 `Cluster::post` 之间透传调用源，还原完整跨节点日志链路 |
| 节点内存巡检 | JVM `Runtime.totalMemory/freeMemory/maxMemory` | `sysinfo` / Linux `/proc/self/status`（`VmRSS`）+ 容器/系统内存上限 + `std::thread::available_parallelism()` | 完整填充 `DaemonNodeStatusAnswer`，`insight_web` 面板开箱即用 |
| CLI 参数与编译部署 | `kotlinx-cli` + Gradle 9.2.0 + `eclipse-temurin:21-jdk-jammy` 挂载 `server.jar` | `clap`（`--kind` / `--id`）+ Cargo Workspace（Rust 1.86+ 构建容器 + 缓存卷）+ `debian:bookworm-slim` 挂载统一二进制 `simple-rust-actor` | 保留 `deploy/start.bat`（支持 `--skip-build` / `--no-pause`）、`deploy/stop.bat` 与 `.env` 强校验体验 |

---

## 3. 仓库目录与 Cargo Workspace 规划

目录结构 1:1 对齐 `SimpleKtActor`，命名遵循地道 Rust 风格（`snake_case` 文件/模块，`UpperCamelCase` 结构体/Trait，不强加 `I`/`Abs` 前缀），同时保留**单文件单核心类型**、**模块根目录唯一 `xxx_start.rs`**、**领域根唯一 `xxx_service.rs`** 与 **Actor `actor/` 目录三文件规范**。

```text
SimpleRustActor/
├── AGENTS.md                         # 后续落地后的架构与编码规范（由本共识演进）
├── biz/
│   └── 01_SimpleRustActor框架与经典五子棋架构设计.md  # 本文档
├── excel/                            # Luban 4.11.0 策划配置表目录
│   ├── luban.conf                    # server(rust-json) / client(typescript-json) / all
│   ├── Defines/builtin.xml           # 内置类型定义
│   ├── Excels/                       # __tables__.xlsx / __beans__.xlsx / __enums__.xlsx /
│   │                                 # GlobalConfig.xlsx / ShopConfig.xlsx / RankConfig.xlsx
│   ├── Tools/Luban/                  # 项目自包含 Luban 工具（含 Luban.Rust.dll，零绝对路径）
│   └── 导出配置.bat                   # 优先本机 dotnet，自动回退 Docker dotnet:8.0 导出
├── protobuf/                         # 协议定义与前端静态代码导出脚本
│   ├── client/
│   │   ├── msgId.proto               # 仅含 enum MsgId（Req 奇数，Resp/Push 偶数）
│   │   ├── common.proto              # ClientMsg / LoginType / HeadProfile / PlayerBrief / SectorInfo
│   │   ├── error.proto               # 统一业务错误码 ErrorCode（无通用 MsgErrorPush）
│   │   ├── login.proto               # 账号登录、1 服区服列表、角色登录、心跳、互踢/停服推送
│   │   ├── shop.proto                # 商城列表、免费领豆/模拟购买与货架推送
│   │   ├── rank.proto                # 积分排行榜与豆子排行榜
│   │   ├── chat.proto                # 房间聊天（ChatRoom）历史、发送与推送
│   │   └── gomoku.proto              # 五子棋匹配、落子、认输、求和、快照、结算与 72h 回放
│   ├── rpc/
│   │   ├── actor_internal.proto      # Actor 内部邮箱消息（全部 Ask / Answer）
│   │   ├── daemon_rpc.proto          # 集群运维服务（调时 / 节点巡检 / 配置热重载）
│   │   ├── game_rpc.proto            # Game 节点 RPC（跨服互踢、转发下行 Push、终局结算回调）
│   │   ├── center_rpc.proto          # Center 节点 RPC（五子棋匹配/取消、断线重连路由查询、房间路由登记/销毁）
│   │   └── gomoku_room_rpc.proto     # Room 节点五子棋 RPC（建房、重连、离线、落子、认输、求和、房聊）
│   └── 导出协议.bat                   # 导出 protobuf/client/*.proto 为静态 TS/JS 至 client_vue/src/proto/
├── server/                           # Rust Cargo Workspace 多模块服务端
│   ├── Cargo.toml                    # Workspace 根配置与统一依赖版本管理
│   ├── Cargo.lock
│   ├── cfg/                          # Luban -c rust-json 导出的强类型策划配置 crate
│   ├── common/                       # 公共基座 crate（common_start.rs 为根唯一启动入口）
│   │   ├── build.rs                  # tonic-build 编译 ../../protobuf/{client,rpc}
│   │   └── src/
│   │       ├── lib.rs
│   │       ├── common_start.rs       # 9 步统一初始化 + 逆序优雅停机
│   │       ├── actor/                # 组合式 Tokio Protobuf Actor 核心框架
│   │       ├── config/               # ConfigLoader / NetConfig / Nacos/Mongo/Redis YAML
│   │       ├── context/              # NodeContext / NodeKind / NodeId / NodeInfo
│   │       ├── db/                   # MongoDB 独立集合文档（DbAccount/DbPlayer/DbGomokuReplay/DbGlobal）
│   │       │   └── model/            # 内嵌文档结构
│   │       ├── http/                 # Axum 类型化 HTTP 服务端与路由注册/日志/CORS 中间件
│   │       ├── lifecycle/            # ServiceLifecycle
│   │       ├── log/                  # tracing 初始化、MsgLog 与 CallOrigin task_local
│   │       ├── mongo/                # Mongo 连接、DbDocument、DbCollection、Db、GlobalDb
│   │       ├── nacos/                # rnacos 客户端、NacosServiceDiscovery
│   │       ├── net/                  # WebSocket varint32 编解码、RSA/AES CryptSession
│   │       ├── proto/                # 生成协议重导出、ClientMsgProtocol、ProtoHelper、ProtoJson
│   │       ├── redis/                # RedisKey、RedisManager
│   │       ├── rpc/                  # RpcServer、NodeSubscriber、Cluster、DaemonRpcImpl
│   │       ├── service/              # Service / ActorHandler trait 与 ServiceRegistry
│   │       ├── time/                 # GameClock 与 GameTimeListener
│   │       ├── modules/
│   │       │   ├── config/           # ConfigService / ConfigManager / GlobalConfigModule
│   │       │   ├── event/            # EventService / EventData
│   │       │   ├── game_time/        # GameTimeService / GameTimeOffsetManager
│   │       │   ├── id/               # IdService / IdGroup / PlayerId
│   │       │   ├── rank/             # RankConfigModule / RankRedisManager
│   │       │   ├── room/             # RoomConfigModule（五子棋棋盘/入场豆/积分配置）
│   │       │   └── shop/             # ShopConfigModule
│   │       └── resources/            # 默认 conf/*.yml 与 config/json/*.json（内置兜底）
│   ├── portal/                       # Portal 入口服 crate（根唯一 portal_start.rs）
│   │   └── src/modules/game/         # GameRouteService + controller/(game_address, health)
│   ├── game/                         # Game 接入与玩家逻辑服 crate（根唯一 game_start.rs）
│   │   └── src/
│   │       ├── client_message/       # PlayerRequestHandler / PlayerRequestRegistry
│   │       ├── net/                  # GameWsServer / GameClientHandler
│   │       ├── rpc/                  # GameRpcImpl
│   │       └── modules/
│   │           ├── actor_handler/    # SessionActorHandler / AccountActorHandler / PlayerActorHandler
│   │           ├── session/          # SessionService / actor/(3文件) / handler/(HeartBeat)
│   │           ├── account/          # AccountService / actor/(3文件) / manager/ / handler/(Login, SectorList)
│   │           ├── player/           # PlayerService / actor/(3文件) / manager/(存盘/跨天) / handler/(PlayerLogin)
│   │           ├── event/            # PlayerLoginEvent / PlayerSyncModuleDataEvent / PlayerLoginAfterSyncEvent
│   │           ├── shop/             # ShopService / manager/ / handler/(ShopList, ShopBuy)
│   │           ├── rank/             # RankService / manager/ / handler/(RankList)
│   │           ├── chat/             # ChatService / handler/(ChatHistory, ChatSend，仅路由房间聊天)
│   │           └── gomoku/           # GomokuService / manager/(Match, Play, Settle, Replay) / handler/(8个)
│   ├── center/                       # Center 匹配与路由服 crate（根唯一 center_start.rs）
│   │   └── src/
│   │       ├── rpc/                  # CenterRpcImpl
│   │       └── modules/
│   │           ├── actor_handler/    # GomokuMatchActorHandler / GomokuRoomMgrActorHandler
│   │           ├── gomoku_match/     # GomokuMatchService / actor/(3文件) / manager/
│   │           └── gomoku_room_mgr/  # GomokuRoomMgrService / actor/(3文件) / manager/(含 72h 过期回放定时清理)
│   ├── room/                         # Room 五子棋对局服 crate（根唯一 room_start.rs）
│   │   └── src/
│   │       ├── rpc/                  # GomokuRoomRpcImpl
│   │       └── modules/
│   │           ├── actor_handler/    # GomokuRoomActorHandler
│   │           └── gomoku/           # GomokuRoomService / actor/(3文件) / manager/ / model/(GomokuBoard)
│   ├── insight/                      # Insight 运维服 crate（根唯一 insight_start.rs）
│   │   └── src/modules/
│   │       ├── cluster/              # ClusterInspectService + controller/(cluster_nodes, reload_config)
│   │       └── game_time/            # InsightTimeService + controller/(get_time, update_time, reset_time)
│   ├── insight_web/                  # Vue 3 + Vite + TypeScript 分布式时钟与集群巡检前端
│   ├── server/                       # 聚合统一启动入口 crate（产出二进制 simple-rust-actor）
│   │   └── src/main.rs               # clap 解析 --kind / --id，注册 SIGTERM/SIGINT 优雅停机
│   └── robot/                        # 独立加密 WS 压测与端到端验收机器人 CLI（不打入生产运行目录）
├── client_vue/                       # Vue 3 + Vite + TypeScript + Pinia 五子棋游戏客户端
└── deploy/                           # 全 Docker 构建与 Compose 一键启停目录
    ├── Dockerfile.builder            # Rust 编译镜像（可选复用官方 rust 镜像 + Cargo 缓存卷）
    ├── docker-compose.yml            # rnacos / mongodb / redis / center / room1-2 / game1-2 / portal / insight
    ├── .env.example & .env           # 全端口与镜像配置（脚本强校验，零硬编码默认值）
    ├── etc/redis/redis.conf
    ├── data/gameserver/              # 编译产物挂载目录（bin/simple-rust-actor、config/json/、logs/）
    ├── start.bat                     # Docker 编译同步 + 按序停服 + 分层起服与健康检查（支持 --skip-build）
    └── stop.bat                      # 按依赖逆序优雅停服
```

---

## 4. 五类节点拓扑、端口规则与通信链路

### 4.1 节点职责与端口自增规则（完全对齐 `SimpleKtActor`）

同类型节点按 `--id=<N>`（默认 `1`）自动递增端口：
- 内部 gRPC 端口：`base_rpc_port + id - 1`
- 容器内对外监听端口：`base_public_port + id - 1`
- Nacos 注册对外暴露端口：`base_public_port + port_offset + id - 1`

| `NodeKind` | 默认实例数 | 对外基准端口 | 内部 RPC 基准端口 | 核心职责 | 承载业务 Actor |
| --- | --- | --- | --- | --- | --- |
| `portal` | 1 | HTTP `20000` | `21000` | 校验 `game`/`center`/`room` 就绪后，轮询返回可用 Game 的 `ip` 与 `port`（`GET /game`、`GET /health`） | 无 |
| `game` | 2（`game1`, `game2`） | WS `20100+` | `21200+` | 加密 WS 接入、账号原子占位与跨服互踢、1 服选服、玩家主档与 5 分钟脏存盘、商城与每日领豆、排行榜查询、房间聊天与五子棋转发 | `SessionActor`、`AccountActor`、`PlayerActor` |
| `center` | 1 | — | `21300` | 五子棋 FIFO 双人匹配、轮询选 Room 建房、纯内存 `playerId -> (roomId, roomNodeId)` 房间路由、72 小时过期棋谱定期清理 | `GomokuMatchActor`、`GomokuRoomMgrActor` |
| `room` | 2（`room1`, `room2`） | — | `21400+` | 纯内存 15×15 五子棋状态机、落子/认输/求和、房间近 50 条聊天、离线不毁房与跨 Game 重连快照恢复、终局归档 `DbGomokuReplay` 并回调结算 | `GomokuRoomActor` |
| `insight` | 1 | HTTP `20900` | `21500` | 分布式逻辑时钟推进与清零重置（重置前先触发 Center 清理过期棋谱防复活）、全集群节点巡检、全服 Luban 配置热重载 | 无 |

### 4.2 跨节点 Actor 调用拓扑

```mermaid
flowchart LR
    Client["Vue 3 客户端<br/>(WS + RSA/AES + Protobuf)"]
    Portal["Portal 节点<br/>(HTTP :20000)"]
    Game["Game 节点 x2<br/>SessionActor -> AccountActor -> PlayerActor"]
    Center["Center 节点<br/>GomokuMatchActor / GomokuRoomMgrActor"]
    Room["Room 节点 x2<br/>GomokuRoomActor (GomokuBoard)"]
    Insight["Insight 节点<br/>(HTTP :20900) + insight_web"]
    Infra[("rnacos (:9848/:8848)<br/>MongoDB (:37017)<br/>Redis (:36379)")]

    Client -- "GET /game" --> Portal
    Client -- "WS /ws (RSA->AES)" --> Game
    Game -- "CenterRpc (匹配/取消/查路由)" --> Center
    Center -- "GomokuRoomRpc (建房)" --> Room
    Center -- "GameRpc (匹配成功推送)" --> Game
    Game -- "GomokuRoomRpc (落子/认输/求和/房聊/重连/离线)" --> Room
    Room -- "GameRpc (下行Push/终局结算)" --> Game
    Room -- "CenterRpc (销毁路由)" --> Center
    Insight -- "DaemonRpc (调时/巡检/热重载)" --> Game
    Insight -- "DaemonRpc" --> Center
    Insight -- "DaemonRpc" --> Room
    Game --- Infra
    Center --- Infra
    Room --- Infra
```

---

## 5. Rust 组合式 Actor 框架详细设计

### 5.1 核心类型与执行模型

每个业务领域的 Actor 在 `modules/<领域>/actor/` 下严格包含 3 个文件：
1. `xxx_actor.rs`：定义类型别名 `pub type XxxActor = ActorContext<XxxActorId, XxxActorState>;` 及职责注释；
2. `xxx_actor_id.rs`：实现 `ActorId` trait（`#[derive(Clone, Debug, Eq, PartialEq, Hash)]` + `Display`；单例 Actor 使用单元结构体 `pub struct GomokuMatchActorId;`）；
3. `xxx_actor_state.rs`：实现 `ActorState` trait，存放该 Actor 独占的可变内存状态。

```text
任意调用方 (WS Handler / gRPC Impl / 其他 Actor / 定时任务)
        │  call_proto(actor_id, Ask) / post_proto(actor_id, Ask)
        ▼
  ActorManager ──► ActorGroup<Id, S> (DashMap<Id, ActorHandle>)
                           │
               mpsc::UnboundedSender<Envelope>
                           │
                           ▼
        tokio::spawn 单任务循环 (持有 ActorContext<Id, S>)
         ├─ 绑定 tokio::task_local! CALL_ORIGIN = "<node>.<Actor>(<id>)"
         ├─ 顺序 recv() 邮箱消息，串行执行已注册的 async handler(&mut ctx, ask)
         ├─ 若 call_proto：结果通过 oneshot::Sender<Result<BoxAny, ActorError>> 回传
         ├─ 若 post_proto：错误仅记录日志，不中断 Actor 主循环
         └─ 若 ctx.close() 被调用：退出循环 -> drain 残留邮箱通知 NotFound
                                   -> 从 DashMap 移除自身 -> 依次执行 on_close 钩子
```

### 5.2 三种注册原语与启动校验

在各节点 `modules/actor_handler/xxx_actor_handler.rs`（实现 `ActorHandler`）的 `register_handlers(&self, manager: &ActorManager)` 中注册：

| 原语 | `spawn` | `request` | 语义与典型场景 |
| --- | --- | --- | --- |
| `proto_spawn::<Ask, Answer>` | `true` | `false` | 仅创建新 Actor（已存在返回 `None`）；唯一允许携带 `initial_state`（如 `SessionConnectedAsk` 传入 WS 发送句柄、`GomokuRoomCreateAsk` 建房） |
| `proto_request::<Ask, Answer>` | `false` | `true` | 仅发给已存在 Actor（不存在返回 `None`）；绝大多数业务操作均用此方式 |
| `proto_request_spawn::<Ask, Answer>` | `true` | `true` | 不存在自动拉起、已存在直接复用，传入 `spawning: bool`（如单例常驻 `GomokuMatchActor`、`GomokuRoomMgrActor`） |

**启动期硬性校验**：
- 注册的 `Ask` 类型名必须以 `Ask` 结尾，`Answer` 类型名必须以 `Answer` 结尾（无业务返回值统一用 `ActorAnswer`）；
- 同一 `ActorId` 组内同一 `Ask` 类型禁止重复注册；
- 禁止在 Actor 邮箱内 `call_proto` 自身（避免自调用死锁），跨层调用保持无环单向（`Game -> Center -> Room`），反向通知一律走 `post_proto` / `Cluster::post_*`。

### 5.3 节点启动（9 步）与优雅停机顺序

与 `SimpleKtActor` 的 `CommonStart` 保持完全一致：
1. `NodeContext::init_identity(kind, node_id)` + 初始化 `tracing` 文件与控制台日志（定向 `../logs/<processName>.log`）；
2. `ServiceLifecycle::init()`：按 `ServiceOrder`（`ConfigService -> EventService -> Default`）执行全部已注册 `Service::on_init()`（此时注册事件监听、构建 `PlayerRequestRegistry` 并强校验奇数 `MsgId` 零遗漏零重复）；
3. `NacosClient::init()`：等待 `rnacos`（`:8848` / `:9848`）可达并初始化 gRPC SDK（每 5s 重试）；
4. `ConfigService::load()` + 加载 `net.yml` → `NodeContext::init_node_info(node_info)`；
5. `Mongo::init()` + `Db::start()`（建立集合与索引）；
6. `RedisManager::init()`（校验 `RedisKey` 去重）+ `GameTimeService::load_offset()`（恢复逻辑时钟偏移）；
7. `GlobalDb::load()`（加载或首次写入全服分区码 `code` 与开服时间 `first_open_at`）；
8. `NacosServiceDiscovery::start()`（拉取全集群节点快照并订阅变更）；
9. `ServiceLifecycle::start()`：按序执行 `Service::on_after_init()`（含全部 `ActorHandler::register_handlers()` 与后台调度任务）；
10. 启动各节点专属接入层（`RpcServer` / `GameWsServer` / `AxumHttpServer`）→ `rpc.mark_ready()` → `NacosClient::register_current_node()`。

**优雅停机（`SIGTERM` / `SIGINT`）**：摘除 Nacos 注册 → 停接入层并通知在线玩家下线/强制存盘（`finalize_proto`）→ 排空并关闭 `RpcServer`（最多 5s）→ 逆序执行 `Service::on_shutdown()` → 关闭出站 gRPC 通道、Redis、MongoDB、Nacos 客户端。

---

## 6. 核心业务设计（完整五子棋闭环）

### 6.1 登录、1 服选服、跨服互踢与主档存盘

1. 客户端 `GET /game` 向 `Portal` 获取可用 Game 的 `ip` 与 `port`，直连 `ws://{ip}:{port}/ws` 完成 RSA/AES 握手，创建 `SessionActor`。
2. `MsgAccountLoginReq` 进入 `SessionActor` → 调用本机 `AccountService` 在 `AccountActor` 邮箱执行 MongoDB 原子占位：
   - 本 Game 已存在 `AccountActor`：下发 `AccountLogoutPush(LogoutOtherLogin)` 踢掉旧连接并关闭旧会话，拒绝本次新登录返回 `AccountFailPush(LoginAlreadyLogin)`；
   - 本 Game 无 `AccountActor`：执行 `Db.db_account.find_one_null_and_update`；无文档则 `insert`；主键冲突则查 `old_game_id` 经 `Cluster::call_game` 跨服 `kick_account`（若旧节点失联且物理时间超 1 分钟，则原子清空过期占位），并拒绝本次新登录返回 `LoginAlreadyLogin`。
3. 占位成功返回 `AccountLoginResp` → `MsgSectorListReq` 返回固定 1 服 → `MsgPlayerLoginReq(sector_id = 1)` 创建 `PlayerActor`，依次在 `PlayerActor` 邮箱内发布 `PlayerLoginEvent` → `PlayerSyncModuleDataEvent`（同步商城货架等模块数据）→ `PlayerLoginAfterSyncEvent` → 下发 `PlayerLoginFinishPush`；并自动向 `Center.GomokuRoomMgrActor` 查询未结束对局，若存在则触发断线重连恢复。
4. **主档存盘**：首次建档立即入库；在线期间 `PlayerActor` 每 5 分钟检查脏标记（仅在变更时写库）；正常下线与优雅停服强制落盘后再释放账号占位。

### 6.2 经典五子棋玩法、无锁资金守恒与断线重连

- **棋盘与规则**：`15 × 15` 标准木盘（索引 `y * 15 + x`，`0..14`，由 `GlobalConfig.board_size` 控制），随机黑白、黑棋先手、无禁手、无单步超时判负，五连即胜，225 格满盘判和。
- **支持操作**：匹配/取消匹配、落子（`GomokuMoveReq`）、主动认输（`GomokuResignReq`）、发起求和（`GomokuDrawOfferReq`）、回应求和（`GomokuDrawRespondReq`）、房间聊天（`ChatSendReq` / `ChatHistoryReq`，仅 `ChatRoom` 频道，内存 50 条）。
- **无锁豆子与积分经济**（由 `GlobalConfig.xlsx` 驱动）：
  - 新角色初始 `1000` 豆、`1000` 积分；
  - 匹配前 `PlayerActor` 串行校验未排队/未在房且 `beans >= 50`，先扣 `50` 豆再 `Cluster::call_center` 入队（远端失败或超时原地全额回滚）；
  - 取消匹配或排队期断线时，仅当 `Center.GomokuMatchActor` 确认移出成功（`removed == true`）后才在 `PlayerActor` 全额退还 `50` 豆，杜绝“既退豆又开房”竞态；
  - 开局后胜/负/和均不发豆不退入场豆；积分胜 `+10`、负 `-10`（最低 `0`）、和棋不变；终局由 `Room` 异步回调双方 `Game` 完成结算（离线玩家直接更新 MongoDB 并刷新 Redis 排行榜）。
- **纯内存房间与断线重连**：房间状态不入 MongoDB；任意一方或双方离线均**不判负、不毁房**，仅推送 `GomokuPlayerStatusPush(online = false)`；重连进 1 服（即使落到另一台 `Game`）后，`PlayerActor` 向 `Room` 发送 `PlayerReconnect` 更新 `new_game_node_id`，`GomokuRoomActor` 立即推送全量 `GomokuRoomSnapshotPush`（225 格棋盘、当前轮次、最后一手、待回应求和与近 50 条房间聊天）实现无缝续弈。

### 6.3 72 小时终局棋谱回放

- 房间创建时通过 `IdService::new_gomoku_replay_id()` 分配全局唯一不复用 ID；
- 每次通过校验的落子、认输、发起/拒绝/同意求和记为 1 步（五连/满盘随最后落子结束，断线与聊天不入棋谱）；
- 终局按 `GameClock` 上海逻辑时钟记录 `ended_at` 与 `expire_at = ended_at + 72h`，双方共用 1 份 `DbGomokuReplay` 文档；
- `GomokuReplayListReq` 返回本人近 72 逻辑小时摘要，`GomokuReplayPlayReq(replay_id)` 二次校验归属与逻辑过期时间后返回完整动作序列（不暴露 `roomId`）；
- `Center` 定时清理过期文档；`Insight` 执行时钟重置清零前同步触发按回拨前逻辑时间清理过期文档，防止时间回拨导致棋谱复活。

### 6.4 商城（免费领豆 / 模拟购豆）与双维度排行榜

- **商城（`ShopConfig.xlsx`）**：支持免费每日领豆与模拟购豆，每行定义商品 ID、价格（分）、到账豆数、每日限购、插画与排序；`PlayerActor` 按上海逻辑日期记录已购次数，时钟重置不清空已购记录。
- **双维度排行榜（`RankConfig.xlsx` + Redis ZSet）**：支持积分榜（`RankScore`）与豆子榜（`RankBeans`），独立按数值降序，同值按首次达到该数值的先后排序（score 编码保留同分先达次序，重登不改变排名）；打开排行榜界面时按需拉取。

---

## 7. 协议、数据集合、配置表与脚本硬性规范

### 7.1 Protobuf 协议清单与规范

- 客户端请求 `Req` 奇数、响应 `Resp` / 推送 `Push` 偶数，无通用 `MsgErrorPush`（错误码统一在对应 `XxxResp.code` 返回）；
- 内部 gRPC 与 Actor 邮箱消息严格遵循 `Ask / Answer` 后缀；
- 协议文件保留 `SimpleKtActor` 的排布与行尾注释对齐风格；
- `protobuf/导出协议.bat` 静态导出 `protobuf/client/*.proto` 到 `client_vue/src/proto/`（零本机绝对路径）。

### 7.2 MongoDB 集合与 Redis Key 清单

| 存储 | 集合 / Key | 职责与核心索引 |
| --- | --- | --- |
| MongoDB | `Global`（`DbGlobal`，`_id = 1`） | 全服分区码 `code`、首次开服时间 `firstOpenAt`、原子发号序列 `seq`（`Player` / `GomokuRoom` / `GomokuReplay`） |
| MongoDB | `Account`（`DbAccount`，`_id = accountId`） | 跨服原子登录占位（`gameNodeId`、`loginAt`、`playerId`） |
| MongoDB | `Player`（`DbPlayer`，`_id = playerId`） | 玩家主档（昵称、头像、`beans`、`score`、五子棋胜负和战绩、商城每日限购记录、`lastModuleSyncDay`） |
| MongoDB | `GomokuReplay`（`DbGomokuReplay`，`_id = replayId`） | 72 逻辑小时棋谱回放（复合索引：`blackPlayerId/endedAt`、`whitePlayerId/endedAt`、`expireAt`） |
| Redis | `RedisKey::RankPlayerMetaHash`（`game:rank:meta`） | 排行榜玩家基础展示快照（昵称、头像） |
| Redis | `RedisKey::OnlinePlayerHash`（`game:online:players`） | 玩家当前在线 `gameNodeId` 映射 |
| Redis | `RedisKey::GameTimeOffset`（`game:time_offset`） | 分布式逻辑时钟偏移量持久化 |
| Redis | `RedisKey::Lock`（`game:lock:`） | 仅限运维调时 `GameTimeOffsetManager` 使用的 `SET NX EX` 锁 |
| Redis | 排行榜 ZSet Key | 由 `RankConfig.xlsx` 驱动（积分榜 / 豆子榜） |

### 7.3 策划表（Luban）清单

仅保留五子棋闭环所需 6 张表（位于 `excel/Excels/`）：
- 元数据表：`__tables__.xlsx`、`__beans__.xlsx`、`__enums__.xlsx`
- 业务表：`GlobalConfig.xlsx`（竖表：棋盘尺寸、初始豆/积分、入场豆、胜负积分、回放保留小时等）、`ShopConfig.xlsx`（免费领豆与模拟购豆档位）、`RankConfig.xlsx`（积分榜与豆子榜定义）

### 7.4 全 Docker 构建、部署与脚本规范

1. **零绝对路径**：`excel/导出配置.bat`、`protobuf/导出协议.bat`、`deploy/start.bat`、`deploy/stop.bat` 全部基于 `%~dp0` 相对路径解析；
2. **Docker 化 Rust 构建与运行**：
   - `deploy/start.bat` 调用 Docker `rust` 构建镜像（通过命名卷缓存 `/usr/local/cargo/registry` 与 `/workspace/server/target` 加速增量构建）编译 Linux release 二进制 `simple-rust-actor`（及 `robot`）同步至 `deploy/data/gameserver/bin/`，并同步 `config/json/`；
   - `portal` / `game1-2` / `center` / `room1-2` / `insight` 共用轻量 `debian:bookworm-slim` 运行时镜像挂载 `/data/gameserver`；
   - 按 `Stage 1: mongodb / redis / rnacos -> Stage 2: center -> Stage 3: room1-2 / game1-2 -> Stage 4: portal / insight` 顺序启动并执行 TCP/HTTP 健康校验；支持 `--skip-build`、`--no-pause`；
   - `deploy/.env` 强校验全部镜像与宿主机端口变量，严禁脚本与 `docker-compose.yml` 写硬编码默认值。
3. **编码与 Git 规范**：所有源码 UTF-8 无 BOM + LF 换行（`.bat` 可 CRLF）；`XxxService`、`XxxManager`、`XxxRpcImpl`、Client Handler 与 Actor Handler 具备清晰中文功能注释；Git 提交信息使用简洁中文（`新增：`、`修复：`、`优化：`、`重构：`、`文档：`）。

---

## 8. 拟定实施阶段（审核通过后按序推进）

1. **Phase 1：工程骨架、协议与配置表**
   - 初始化 `server/` Cargo Workspace、裁剪并编写 `protobuf/`、`excel/`（Luban `rust-json` + `typescript-json` 导出验证）与 `deploy/` 基础设施（`rnacos` / `mongodb` / `redis` + Rust Docker 构建链路验证）。
2. **Phase 2：`common` 核心框架基座**
   - 实现 `NodeContext`、`ServiceRegistry`/`ServiceLifecycle`、组合式 Tokio Protobuf Actor 框架、`NacosClient`/`NacosServiceDiscovery`、`ConfigLoader` + Luban `ConfigService`/`ConfigManager`、`Mongo`/`Db`/`Redis`/`IdService`、`GameClock`、`EventService`、`tracing` + `CallOrigin`、`RpcServer`/`Cluster`/`DaemonRpcImpl`、`Axum` HTTP 封装与 WS `varint32` + `RSA/AES` 编解码。
3. **Phase 3：五类业务节点与五子棋全链路**
   - 实现 `portal`、`insight`、`center`（`GomokuMatchActor` / `GomokuRoomMgrActor` / 过期回放清理）、`room`（`GomokuRoomActor` / `GomokuBoard` / 房间聊天 / 重连 / 结算 / 棋谱归档）与 `game`（`SessionActor` / `AccountActor` / `PlayerActor` / 商城 / 排行榜 / 五子棋与房聊转发）。
4. **Phase 4：端到端验收（`robot` + `client_vue` + `insight_web`）**
   - 完成精简版 Vue 3 `client_vue/`（五子棋大厅、棋盘、房聊、商城、排行榜、72h 回放）、`insight_web/`（调时、巡检、热重载）与 Rust `robot` 自动化端到端测试（登录互踢、匹配退豆、双人完整对局、跨 Game 断线重连、72h 回放、调时与热重载），并在全集群 Docker 环境下跑通验证。
