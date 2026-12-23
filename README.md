<div align="center">

# SimpleRustActor · 清风棋亭

**基于 Rust + Tokio 组合式 Actor 模型的分布式实时游戏服务端框架与经典五子棋全栈开源项目**

[![Rust](https://img.shields.io/badge/Rust-1.88%2B-orange?logo=rust&logoColor=white)](https://www.rust-lang.org/)
[![Tokio](https://img.shields.io/badge/Tokio-Async%20Actor-000000?logo=rust&logoColor=white)](https://tokio.rs/)
[![Tonic gRPC](https://img.shields.io/badge/Tonic%20gRPC%20%2B%20Prost-Protobuf%203-4285F4)](https://github.com/hyperium/tonic)
[![Axum](https://img.shields.io/badge/Axum-0.8%20WS%20%2F%20HTTP-2E7D32)](https://github.com/tokio-rs/axum)
[![Vue 3](https://img.shields.io/badge/Vue-3%20%2B%20TypeScript-4FC08D?logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![Unity 2022](https://img.shields.io/badge/Unity%202022-xLua%20%7C%20HybridCLR-000000?logo=unity&logoColor=white)](https://unity.com/)
[![Cocos Creator](https://img.shields.io/badge/Cocos%20Creator-3.8.8%20%2B%20protobuf.js-55C2E1?logo=cocos&logoColor=white)](https://www.cocos.com/)
[![Docker Compose](https://img.shields.io/badge/Docker%20Compose-10%20Containers-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)

一款可直接在本机一键拉起 **10 容器微服务集群**、单业务节点常驻内存仅 **~9–10 MB** 的生产级 Rust 游戏服务端架构实战项目，并配套 **四套异构多引擎玩家客户端（Vue 3 / Unity xLua / Unity HybridCLR / Cocos Creator 3.8.8）**，支持任意跨端实时同房联机对弈。<br/>
完整涵盖 **声明式 `#[derive(Injectable)]` 依赖注入容器**、**组合式 Tokio Actor 并发框架**、**RSA/AES 加密 WebSocket 长连接**、**经典 15×15 五子棋匹配/对弈/房聊/跨服无感重连/72 逻辑小时棋谱回放**、**每日限购商城**、**Redis ZSet 双维度排行榜**、**分布式逻辑时钟运维台**、**自包含 Luban 4.11 配置热重载** 与 **全链路加密验收机器人 CLI**。

</div>

> [!IMPORTANT]
> ### 🔥 欢迎加入技术交流 QQ 群
>
> [![点击一键加入 QQ 交流群](https://img.shields.io/badge/%E7%82%B9%E5%87%BB%E4%B8%80%E9%94%AE%E5%8A%A0%E5%85%A5%20QQ%20%E4%BA%A4%E6%B5%81%E7%BE%A4-1134247984-FF5722?style=for-the-badge&logo=qq&logoColor=white&labelColor=12B7F5)](https://qm.qq.com/q/JaZyZ28ywW)
> &nbsp;
> ![作者 QQ](https://img.shields.io/badge/%E4%BD%9C%E8%80%85%20QQ-1072772483-24292F?style=for-the-badge&logo=qq&logoColor=white&labelColor=EB1923)
>
> - **官方 QQ 交流群**：**[👉 点击这里一键加入「SimpleKtActor分布式游戏服务器」（群号：`1134247984`）](https://qm.qq.com/q/JaZyZ28ywW)**
> - **作者 QQ**：**`1072772483`**（欢迎交流游戏服务端架构、Rust Actor 模型设计与本地部署问题）

<div align="center">
  <img src="docs/images/05-gomoku-match.jpg" alt="清风棋亭经典五子棋实时对弈与房间聊天" width="94%" />
  <br/>
  <sub>清风棋亭 · 经典 15×15 五子棋：双人跨 Game 匹配开房、实时落子广播、近 50 条房间聊天、求和/认输与跨服断线不断负重连</sub>
</div>

---

## 目录

- [核心技术亮点](#核心技术亮点)
- [四端多引擎玩家客户端矩阵](#四端多引擎玩家客户端矩阵)
- [集群运行实景（单节点 ~9–10 MB 内存）](#集群运行实景单节点-910-mb-内存)
- [游戏客户端实机截图](#游戏客户端实机截图)
  - [1. 登录接入与游戏大厅](#1-登录接入与游戏大厅)
  - [2. 快速匹配、实时对弈与终局结算](#2-快速匹配实时对弈与终局结算)
  - [3. 商城、双维度排行榜与 72 小时棋谱回放](#3-商城双维度排行榜与-72-小时棋谱回放)
- [系统架构与五类节点设计](#系统架构与五类节点设计)
- [项目目录总览](#项目目录总览)
- [全栈技术选型](#全栈技术选型)
- [5 分钟本地跑通全集群](#5-分钟本地跑通全集群)
- [独立加密 WebSocket 验收机器人 CLI](#独立加密-websocket-验收机器人-cli)
- [二次开发指南](#二次开发指南)

---

## 核心技术亮点

- **极低资源占用的 Rust + Tokio 组合式 Actor 引擎**：
  - 每个业务 Actor（`SessionActor` / `AccountActor` / `PlayerActor` / `GomokuMatchActor` / `GomokuRoomMgrActor` / `GomokuRoomActor`）独占内存状态并通过有界 Tokio `mpsc` 邮箱串行消费，**业务层零 `Mutex`、零 Redis 分布式锁**。
  - 单一二进制（`simple-rust-actor`）在 `debian:bookworm-slim` 中运行，**单个微服务节点常驻内存仅 9–10 MB，空载 CPU < 0.05%**。
- **声明式依赖注入（`#[derive(Injectable)]` + `#[inject]`）与严格分层**：
  - 通过自研过程宏 `di_macros` 与零 `unsafe` 的 `OnceLock<Arc<T>>` 容器实现声明式字段注入，原生支持循环依赖与独立集成测试装配校验（`server/server/tests/di_wiring_test.rs`）。
  - 严格遵循 **`Handler -> Service -> Manager / ProtoManager`** 领域分层：17 个客户端请求处理器基于泛型 `PlayerRequestHandler<Req>` 仅保留单行路由；协议组装统一收口至 `XxxProtoManager`；下行发包通过 `ClientMessage` 编译期自动推导 `MsgId`（`player_service.post_to_client(playerState, &resp)`）。
- **五类节点微服务集群与端口自增**：
  - `Portal`、`Game (×N)`、`Center`、`Room (×N)`、`Insight` 共享统一二进制，通过 `--kind` 与 `--id` 启动并按 `id - 1` 自动递增对外/内部 RPC 端口，依托 **rnacos** 实现服务发现与水平扩展。
- **全链路 Protobuf + RSA/AES 加密长连接 + 显式 gRPC**：
  - 客户端与 `Game` 基于 Axum WebSocket + `varint32` 分帧 + **RSA-1024 密钥交换 + AES-128-ECB/PKCS7 全帧加密** + Protobuf；服务端节点间基于 Tonic gRPC 与连接池（`Cluster::call_* / post_*`）显式通信。
- **生产级对局与数据一致性闭环**：
  - **跨服账号互斥**：MongoDB 原子条件更新占位 + 跨 `Game` RPC 顶号互踢 + 节点失联 1 分钟自动过期释放。
  - **纯内存房间 + 跨 Game 无感重连**：`Room` 节点纯内存承载对局，断线不判负、重连可落到任意 `Game` 节点并瞬间恢复全量棋盘与房聊历史；终局异步归档 72 逻辑小时棋谱并回写双方 `Game`（离线直写 MongoDB + Redis 兜底）。
  - **分布式逻辑时钟（`GameClock`）与 Luban 4.11 热重载**：支持通过 `Insight` 运维台全服快进/重置逻辑时钟（含重置前过期棋谱彻底清理防复活）与一键热刷新策划配置表。
- **一套协议与策划表，四端多引擎跨端互联**：
  - 提供 **Vue 3 Web 端**、**Unity 2022 + xLua 端**、**Unity 2022 + HybridCLR 端** 与 **Cocos Creator 3.8.8 端** 共四套完整开源客户端实现，均 1:1 复刻「清风棋亭」全部玩法（登录/互踢、匹配/退豆、15×15 实时对弈与房聊、断线重连、商城、双榜、72h 棋谱回放），共享同一套 `protobuf/导出协议.bat` 与 `excel/导出配置.bat` 管线，支持不同引擎客户端任意跨端同房对弈。

---

## 四端多引擎玩家客户端矩阵

四套客户端全部严格对齐服务端 **RSA-1024 + AES-128-ECB/PKCS7 + `varint32` + Protobuf** 加密 WebSocket 线协议，且已全部接入 **Luban 4.11** 配置表，既可独立体验，也可作为不同游戏引擎的架构参考模板：

| 客户端目录 | 引擎与定位 | 语言与热更方案 | Protobuf 方案 | Luban 配置表方案 | 传输加密实现 | 架构设计文档 |
| --- | --- | --- | --- | --- | --- | --- |
| **`client_vue/`** | **Vue 3 + Vite 6**（Web 轻量联调基线） | TypeScript 5 + Pinia | `protobufjs` 静态 JS/TS | `typescript-json`（静态导入 JSON） | `node-forge`（RSA-1024 + AES-128-ECB） | [01_架构设计](server/biz/01_SimpleRustActor框架与经典五子棋架构设计.md) |
| **`client_unity_xlua/`** | **Unity 2022.3.62f3c1**（Built-in + UGUI） | C# 底座 + **Tencent/xLua**（Lua 5.3 原生 64 位整数） | **`starwing/lua-protobuf`**（`pb.c` 编入 `xlua.dll` + `game_proto.pb.bytes`） | `lua-lua`（纯 Lua 表零解析开销） | .NET 原生 `RSA` / `Aes` + `ClientWebSocket`（零商业插件） | [02_Unity_xLua架构设计](server/biz/02_Unity_xLua_客户端架构设计.md) |
| **`client_unity_hybirdclr/`** | **Unity 2022.3.62f3c1**（Built-in + UGUI） | 纯 C#（AOT 底座 + **HybridCLR** 原生 C# 热更 DLL） | **`protobuf-net` v3.2.x**（关闭 `AutoCompile` 兼容 IL2CPP） | `cs-newtonsoft-json` + `StreamingAssets/Config/Json` | .NET 原生 `RSA` / `Aes` + `ClientWebSocket`（零商业插件） | [03_Unity_HybridCLR架构设计](server/biz/03_Unity_HybridCLR_客户端架构设计.md) |
| **`client_cocos/`** | **Cocos Creator 3.8.8**（2D UI 1280×720） | 全栈 TypeScript 5（全链路 `async / await` 无业务回调 + 零自定义脚本 Prefab） | **`protobufjs` + `long`**（纯 TS ESM 静态模块） | `typescript-json` + `resources/config/*.json`（启动 `resources.loadDir` 加载） | 纯 TS 零外部依赖（ES2020 `BigInt` RSA-1024 + FIPS-197 AES-128-ECB） | [04_Cocos_3.8.8架构设计](server/biz/04_Cocos_3.8.8_客户端架构设计.md) |

> [!TIP]
> 任意两套客户端（例如左侧打开 **Vue 3** 浏览器窗口，右侧打开 **Cocos Creator 3.8.8** 预览或 **Unity** 编辑器）均可直接连入本机同一个 10 容器服务端集群，实时跨端匹配对弈、房聊、求和/认输与复盘回放。

### 1. `client_vue/` · Vue 3 + Vite + TypeScript Web 客户端（联调基线）

- **定位与核心栈**：`Vue 3.5` + `Vite 6.1` + `TypeScript 5.7` + `Pinia 2.3` 单页应用，零安装成本、开箱即跑，作为其余三套游戏引擎客户端的功能与「清风棋亭」视觉基线。
- **网络与加密**：浏览器原生 `WebSocket` + `fetch /game`（内置 Vite 代理）；使用 `node-forge 1.3` 实现 1024-bit RSA X.509 SPKI DER 公钥握手、RSAES-PKCS1-V1_5 解密 AES 密钥、AES-128-ECB/PKCS7 加解密与 `varint32` 粘包/半包分帧。
- **协议与配置表**：使用 `protobufjs 7.4` + `protobufjs-cli`（`pbjs -t static-module -w es6 --keep-case` + `pbts`）生成静态 JS/TS 协议；接入 Luban 4.11 `typescript-json`（`schema.ts` + `json/*.json`）统一驱动区服、入场豆、棋盘规格、房聊上限、商城与排行榜配置。
- **状态与界面**：单一 `Pinia` Store（`gameStore.ts`）管理登录、心跳、逻辑时钟、匹配、15×15 棋盘与弹窗状态，配合响应式 CSS 实现全部 3 主页面 + 3 业务弹窗。

### 2. `client_unity_xlua/` · Unity 2022 + Tencent/xLua + lua-protobuf 客户端（Lua 热更范本）

- **定位与引擎**：基于 **Unity `2022.3.62f3c1`**（Built-in RP + UGUI，`1280×720` 自适应），聚焦 Windows x64（Editor 直接点 Play 运行，支持 CLI 构建独立 `.exe`），**零第三方商业插件**（不依赖 BestHTTP / DOTween / TMP 超大字库）。
- **热更新与原生库**：集成腾讯 **[Tencent/xLua](https://github.com/Tencent/xLua)**（采用 **Lua 5.3** 原生 64 位整数，完美承载 `playerId` / `roomId` / `beans` / `serverTime` / `replayId`，规避 LuaJIT 52-bit 精度截断），并将 **[starwing/lua-protobuf](https://github.com/starwing/lua-protobuf)**（`pb.c`）直接编入 `Assets/Plugins/x86_64/xlua.dll`，同时在 `NativeBuild/` 保留 VS2019 + CMake 一键复现构建脚本。
- **C# 底座与 Lua 业务分层**：
  - **C# 稳定底座**：.NET 原生 `System.Net.WebSockets.ClientWebSocket` 异步收发 + `ConcurrentQueue` 主线程派发、.NET 原生 `RSA`/`Aes` 加密编解码（`CryptClientCodec`）、`UnityWebRequest`（`HttpManager`）、`LuaManager`、`ResourceLoader`、`FontManager`（动态中文字体）与 `UIReferenceCollector`。
  - **Lua 业务层**：对标服务端按领域分包为 `Modules/{Clock,Player,Login,Lobby,Chat,Gomoku,Shop,Rank,Replay}/{api,model,ctrl,ui}`，配套 `Constant/`（`EventConst` / `ScreenConst` / `UIOrderConst` / `UIWindowConst` / `ToastKindConst`）消除魔法字符串；Editor 直读 `Assets/LuaScripts/*.lua`，构建时由 `LuaBuildProcessor` 自动同步至 `StreamingAssets/`。
- **协议、配置与 UI 生成**：`protoc` 导出单个二进制描述符 `game_proto.pb.bytes` 并自动生成 `ProtoDefs.lua`（开启 `enum_as_value` 与 `use_default_values`）；Luban 4.11 `-c lua-lua -d lua` 导出纯 Lua 表零解析开销；Editor 工具 `UIPrefabBuilder.cs` 一键生成 `Boot.unity` 与 10 个 `Resources/*.prefab`（圆角 9-slice 精灵 + 持久化中文字体）。

### 3. `client_unity_hybirdclr/` · Unity 2022 + HybridCLR + protobuf-net 客户端（纯 C# 热更范本）

- **定位与热更架构**：基于 **Unity `2022.3.62f3c1`**（Built-in RP + UGUI，`.NET Standard 2.1`），通过 UPM 集成 **[focus-creative-games/hybridclr](https://github.com/focus-creative-games/hybridclr)**（`v9.2.1`），实现全栈单语言纯 C# 热更新，彻底告别跨语言胶水与 `GenCode` 维护负担。
- **AOT / HotUpdate 程序集边界**：
  - **`SimpleRustActor.AOT.asmdef`（最小常驻主包）**：仅保留 `Main` 启动引导、`HotUpdateBootstrap` / `HotUpdateLoader`（支持 AOT 补充元数据加载与 `IHotUpdateAssetProvider` 远端热更扩展点）、`UIReferenceCollector`、`ResourceLoader`、`FontManager` 与 .NET 原生 `CryptClientCodec` / `HttpManager` / `WebSocketManager`。
  - **`SimpleRustActor.HotUpdate.asmdef`（最大热更层 → `HotUpdate.dll.bytes`）**：承载 `GameApp`、`ModuleRegistry`、`Constant/`、`Core/`（强类型 `BaseUI` / `UIManager` / `EventBus`）、`Net/`、`Proto/Gen/`、`Config/` 与全部 9 大业务模块；**Prefab 仅挂载 AOT 脚本 `UIReferenceCollector`**，热更层纯 C# 驱动，杜绝热更脚本丢失。
- **协议与配置表**：集成 **`protobuf-net` v3.2.x**（启动期设置 `RuntimeTypeModel.Default.AutoCompile = false` 禁用 IL Emit 以全面兼容 IL2CPP / HybridCLR），由 `protobuf/gen_csharp_protobuf_net.mjs` 自动生成 `[ProtoContract]` 模型与强类型 `ProtoMsgRegistry`；通过 Unity 官方 UPM `com.unity.nuget.newtonsoft-json 3.2.1` 接入 Luban 4.11 `-c cs-newtonsoft-json -d json`（JSON 数据放 `StreamingAssets/Config/Json` 可热更）。

### 4. `client_cocos/` · Cocos Creator 3.8.8 + protobuf.js + Luban 客户端（纯 TS 2D 引擎范本）

- **定位与渲染**：基于 **Cocos Creator `3.8.8`**（2D UI，`1280×720` 设计分辨率自适应），开启 `project.json` `highQuality: true` 与运行期 `view.enableRetina(true)` 高分屏渲染，配套 2× 高清棋盘（`1120×1120`）/ 棋子（`128×128`）与 Mipmap 线性过滤。
- **全链路 `async / await`（零业务回调）与模块化分层**：全栈 TypeScript `5.7`，将 Cocos 底层资源加载、Luban 初始化、HTTP 寻址与加密 WebSocket 握手全部收口为 `Promise`，业务与 UI 层全面采用线性 `async / await`；1:1 承接 `modules/{clock,player,login,lobby,chat,gomoku,shop,rank,replay}/{api,model,ctrl,ui}` 分层，并建立 10 个 `constant/*.ts` 常量文件彻底消灭硬编码。
- **Protobuf 方案**：npm 引入 **[protobufjs/protobuf.js](https://github.com/protobufjs/protobuf.js)**（`7.x`）+ **`long`**（`5.x` 保障 `int64` 精度），由 `tools/patch_proto_esm.mjs` 自动将 `pbjs`/`pbts` 产物转换为 Cocos 3.8.8 原生纯 TS ESM 模块（`game_proto.ts` + `game_proto_raw.ts` + `game_proto_types.d.ts`），彻底规避 `.js` 被误判为 CJS 的兼容坑。
- **纯 TS 零依赖加密与 Luban 配置**：`CryptClientCodec.ts` 不依赖任何 Node/第三方密码学库，基于标准 ES2020 `BigInt`（Miller-Rabin + CRT 解密）与 FIPS-197 AES-128-ECB/PKCS7 + `varint32` 实现，并通过 `tools/verify_all.mjs` 与 `client_vue` 的 `node-forge` 做双向逐字节交叉校验；Luban 4.11 `-c typescript-json -d json` 输出至 `assets/resources/config/*.json`，启动期经 `resources.loadDir` 异步加载。
- **零自定义脚本 Prefab 规范**：提供离线确定性脚本 `tools/gen_ui_assets.mjs` 一键生成图元、`Boot.scene` 与 10 个 `assets/resources/prefabs/*.prefab`；**全部 10 个 Prefab 严格不挂载任何自定义业务脚本**，运行期由 `BaseUI` 按 `UINodePathConst` 语义路径绑定，彻底杜绝 Missing Script。

---

## 集群运行实景（单节点 ~9–10 MB 内存）

执行 `deploy\start.bat` 后，按 `infra -> center -> room/game -> portal/insight` 四阶段拉起全部 10 个容器。实测 7 个 Rust 业务节点各自仅占 **9–10 MB 内存**，全集群（含 MongoDB、Redis、rnacos）总内存约 **146 MB**：

<div align="center">
  <img src="docs/images/01-docker-cluster.png" alt="Docker Desktop 10 容器集群实时资源监控" width="96%" />
  <br/>
  <sub>Docker Compose 10 容器集群实时状态：rnacos / redis / mongodb / center / game1-2 / room1-2 / portal / insight 全部绿色在线，各 Rust 节点内存稳定在 9–10 MB</sub>
</div>

---

## 游戏客户端实机截图

### 1. 登录接入与游戏大厅

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/images/02-login.jpg" alt="登录界面" width="100%" />
      <br/>
      <sub><b>登录接入</b>：向 Portal 轮询获取 Game WS 地址，自动完成 RSA/AES 加密握手与跨服账号占位</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/images/03-lobby.jpg" alt="游戏大厅" width="100%" />
      <br/>
      <sub><b>清风棋亭大厅</b>：顶部实时显示分布式逻辑时钟、欢乐豆、竞技积分与战绩，底部直达商城/双榜/棋谱回放</sub>
    </td>
  </tr>
</table>

### 2. 快速匹配、实时对弈与终局结算

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/images/04-matching.jpg" alt="快速匹配排队" width="100%" />
      <br/>
      <sub><b>快速匹配排队</b>：PlayerActor 串行预扣 50 豆入队（1000 → 950），支持随时取消并确认移出后全额退豆</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/images/05-gomoku-match.jpg" alt="15x15 五子棋对弈与房聊" width="100%" />
      <br/>
      <sub><b>实时对弈与房间聊天</b>：15×15 标准棋盘、最新落子红点标识、双方在线状态、求和/认输与近 50 条房聊</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="docs/images/06-game-over.png" alt="五子连珠终局结算" width="76%" />
      <br/>
      <sub><b>终局结算弹窗</b>：五子连珠即时判胜，异步回写双方积分（胜 +10 / 负 -10）、持久化主档并刷新 Redis 排行榜</sub>
    </td>
  </tr>
</table>

### 3. 商城、双维度排行榜与 72 小时棋谱回放

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/images/07-shop.jpg" alt="棋亭商城" width="100%" />
      <br/>
      <sub><b>棋亭商城</b>：按 <code>Asia/Shanghai</code> 逻辑日限购，支持每日免费领 200 豆与模拟购豆，Luban 热重载即时生效</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/images/08-rank.jpg" alt="全服双维度排行榜" width="100%" />
      <br/>
      <sub><b>全服双维度排行榜</b>：基于 Redis ZSet（同分先达优先编码），支持竞技积分榜与欢乐豆榜实时切换</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="docs/images/09-replay.png" alt="72 逻辑小时五子棋棋谱回放" width="76%" />
      <br/>
      <sub><b>72 逻辑小时棋谱回放</b>：持久化记录每一手落子与求和事件，支持自动播放、暂停、单步前进/后退与直达终局</sub>
    </td>
  </tr>
</table>

---

## 系统架构与五类节点设计

```mermaid
flowchart LR
    Client["四端玩家客户端<br/>Vue 3 / Unity xLua<br/>Unity HybridCLR / Cocos 3.8.8"] -->|HTTP GET /game| Portal["Portal 入口服<br/>:20000"]
    Client <-->|WS RSA/AES + Protobuf| Game["Game 逻辑接入服 ×2<br/>:20100 / :20101"]
    InsightWeb["Vue 3 运维台<br/>(server/insight_web/)"] -->|HTTP /api/*| Insight["Insight 运维服<br/>:20900"]

    Game <-->|gRPC| Center["Center 中心匹配/路由服<br/>:21300"]
    Game <-->|gRPC| Room["Room 纯内存对局服 ×2<br/>:21400 / :21401"]
    Center <-->|gRPC| Room
    Insight -->|DaemonRpc 调时/热更/巡检| Game
    Insight -->|DaemonRpc| Center
    Insight -->|DaemonRpc| Room

    Game --> Mongo[("MongoDB 5.0")]
    Game --> Redis[("Redis 7.0")]
    Room --> Mongo
    Room --> Redis
    Center --> Mongo
    Portal -.服务发现.-> Nacos[("rnacos")]
    Game -.注册/订阅.-> Nacos
    Center -.注册/订阅.-> Nacos
    Room -.注册/订阅.-> Nacos
    Insight -.注册/订阅.-> Nacos
```

| 节点类型 | 实例数 | 默认端口（对外 / 内部 gRPC） | 核心职责 |
| --- | --- | --- | --- |
| **`portal`** | 1 | HTTP `20000` / gRPC `21000` | 订阅 Nacos `Game` 列表，提供 `/game` 轮询寻址与 `/health` 全集群就绪检查 |
| **`game`** | 2（可水平扩展） | WS `20100~20101` / gRPC `21200~21201` | 加密 WebSocket 接入、账号跨服占位互踢、`PlayerActor` 主档与 5 分钟脏存盘、商城、双榜、棋谱查询 |
| **`center`** | 1 | gRPC `21300` | 全局 FIFO 五子棋匹配队列、轮询选房与房间归属路由、过期棋谱定时/调时清理 |
| **`room`** | 2（可水平扩展） | gRPC `21400~21401` | 纯内存 15×15 五子棋对局权威裁判、房聊缓存、跨 Game 断线重连恢复、终局棋谱归档与结算回调 |
| **`insight`** | 1 | HTTP `20900` / gRPC `21500` | 分布式逻辑时钟推进/重置、全集群节点健康/负载巡检、一键 Luban 配置热重载 |

---

## 项目目录总览

```text
SimpleRustActor/
├── client_vue/                 # Vue 3 + Vite + TypeScript + Pinia Web 玩家端（清风棋亭）
├── client_unity_xlua/          # Unity 2022 + Tencent/xLua (Lua 5.3) + lua-protobuf + Luban Lua 玩家端
├── client_unity_hybirdclr/     # Unity 2022 + HybridCLR (纯 C# 热更) + protobuf-net + Luban C# 玩家端
├── client_cocos/               # Cocos Creator 3.8.8 + protobuf.js (纯 TS ESM) + Luban TS 玩家端
├── docs/images/                # README 实机运行截图
├── protobuf/                   # 客户端（8 个）与服务端内部 RPC（5 个）Protobuf 定义 + 四端一键 导出协议.bat
├── excel/                      # 自包含 Luban 4.11 + 6 张策划配置表 + 五目标一键 导出配置.bat
├── deploy/                     # Docker Compose 10 容器编排、Dockerfile.builder、.env.example、start.bat、stop.bat
└── server/                     # Rust Cargo Workspace（10 crates）、架构文档与运维台前端
    ├── biz/                    # 架构设计共识文档（01_服务端 / 02_Unity_xLua / 03_Unity_HybridCLR / 04_Cocos_3.8.8）
    ├── server/                 # 统一多节点启动入口（simple-rust-actor）与独立 DI 集成测试（tests/）
    ├── common/                 # 公共内核：Actor / DI / GameClock / Nacos / Crypto / Mongo / Redis / gRPC
    │   ├── cfg/                # Luban 自动生成的 Rust 配置表 crate
    │   ├── di_macros/          # #[derive(Injectable)] 与 #[inject] 声明式依赖注入过程宏
    │   └── resources/          # 节点基础配置（conf/）与导出的策划 JSON（config/json/）
    ├── portal/                 # Portal 入口路由服
    ├── game/                   # Game 逻辑与接入服（Session / Account / Player / Shop / Rank / Chat / Gomoku）
    ├── center/                 # Center 匹配队列与房间总控服
    ├── room/                   # Room 纯内存五子棋对局服
    ├── insight/                # Insight 分布式运维控制台服务端
    ├── insight_web/            # Vue 3 + Vite + TypeScript 分布式运维后台
    └── robot/                  # 独立加密 WebSocket 8 大场景端到端验收 CLI
```

---

## 全栈技术选型

| 层级 | 技术栈 |
| --- | --- |
| **服务端语言与运行时** | Rust 1.88+ · Tokio 1.44（纯异步无阻塞） |
| **网络与 RPC 通信** | Axum 0.8（HTTP / WebSocket）· Tonic 0.12（gRPC + 反射）· Prost 0.13（Protobuf） |
| **传输安全** | 纯 Rust `rsa` + `aes` + `ecb`（RSA-1024 密钥交换 + AES-128-ECB/PKCS7 帧加密） |
| **数据与服务治理** | MongoDB 5.0（`mongodb 3.2` + `rustls`）· Redis 7.0（`redis 0.27`）· rnacos（`nacos-sdk 0.4`） |
| **配置表管线** | Luban 4.11（自包含 .NET 8，支持无 .NET 环境自动降级 Docker 导出，同步覆盖 Rust / TS / Lua / C#）· `arc-swap` 无锁热重载 |
| **Web 端与运维台** | Vue 3 · Vite 6 · TypeScript 5 · Pinia · `protobufjs` · `node-forge` |
| **Unity 客户端（双热更范本）** | Unity 2022.3.62f3c1（UGUI）· ① **xLua (Lua 5.3)** + `starwing/lua-protobuf`；② **HybridCLR** + `protobuf-net` v3.2 + `Newtonsoft.Json` |
| **Cocos 客户端** | Cocos Creator 3.8.8 · 全栈 TypeScript 5（`async / await` 无回调）· `protobufjs` + `long` · 纯 TS BigInt RSA/AES · 无脚本 Prefab |
| **容器化与编排** | Docker Compose · 多阶段依赖有序起服 + 纯 `SIGTERM` 逆序优雅停服 |

---

## 5 分钟本地跑通全集群

### 前置依赖
- **Docker Desktop**（已启动，无需本机安装 Rust 工具链，编译全部在 `simple-rust-actor-builder:local` 容器内完成）
- **Node.js 20+**（用于本地运行 Vue 3 玩家端与运维台）

### 1. 一键编译并启动 10 容器服务端集群

```bat
cd deploy
copy .env.example .env
start.bat
```

启动完成后输出：
- Portal 入口：`http://127.0.0.1:20000/health`（应返回 `centerCount=1, roomCount=2, gameCount=2`）
- Insight 运维：`http://127.0.0.1:20900/api/game-time`
- rnacos 控制台：`http://127.0.0.1:30848`

> 优雅停服（按 `portal/insight -> game/room -> center -> infra` 逆序发送 `SIGTERM` 并等待刷盘退出）：
> ```bat
> deploy\stop.bat
> ```

### 2. 启动任意玩家客户端（支持跨端联机）与运维台

- **方式 A：Vue 3 Web 玩家端（最快体验）**
  ```bash
  # 默认端口 5173，打开两个浏览器窗口即可双人对弈
  cd client_vue
  npm install
  npm run dev
  ```

- **方式 B：Cocos Creator 3.8.8 玩家端**
  ```bash
  # 首次打开前安装 protobufjs / long 依赖
  cd client_cocos
  npm install
  ```
  使用 **Cocos Creator 3.8.8** 打开 `client_cocos/`（自动载入 `Boot.scene`），点击顶部 **浏览器预览** 即可联机（Portal 地址留空默认连接 `http://127.0.0.1:20000`）。

- **方式 C：Unity 2022 + xLua 玩家端**
  使用 **Unity 2022.3.62f3c1** 打开 `client_unity_xlua/`，打开场景 `Assets/Scenes/Boot.unity` 并点击 **Play**（仓库已预置 Windows x64 `xlua.dll`，开箱即跑，详见 [02_Unity_xLua_客户端架构设计.md](server/biz/02_Unity_xLua_客户端架构设计.md)）。

- **方式 D：Unity 2022 + HybridCLR 玩家端**
  使用 **Unity 2022.3.62f3c1** 打开 `client_unity_hybirdclr/`，打开场景 `Assets/Scenes/Boot.unity` 并点击 **Play**（支持热更 DLL 编译与加载闭环，详见 [03_Unity_HybridCLR_客户端架构设计.md](server/biz/03_Unity_HybridCLR_客户端架构设计.md)）。

- **分布式运维控制台（可选，默认端口 5174）**
  ```bash
  cd server/insight_web
  npm install
  npm run dev
  ```

---

## 独立加密 WebSocket 验收机器人 CLI

仓库内置独立端到端验收工具 `server/robot`，模拟真实加密 WebSocket 客户端一键验证全部 8 大核心场景：

```bat
docker run --rm --network deploy_default ^
  -v "%cd%\deploy\data\gameserver\bin:/bin_dir" ^
  swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/library/debian:bookworm-slim ^
  /bin_dir/robot --portal http://portal:20000 --insight http://insight:20900 ^
  --game1-ws ws://game1:20100/ws --game2-ws ws://game2:20101/ws
```

覆盖场景：
1. Portal `/health` 就绪检查与双 Game 轮询寻址
2. 跨 Game MongoDB 原子账号占位与顶号互踢
3. 商城每日免费领豆、上海逻辑日限购校验与模拟购豆
4. 匹配预扣 50 豆与取消匹配全额退豆
5. 跨 Game 双人匹配、房间聊天、跨 Game 断线不断负与重连恢复（棋盘 + 房聊）、求和拒绝、五子连珠终局结算
6. Redis ZSet 竞技积分榜与欢乐豆榜实时校验
7. 72 逻辑小时历史棋谱列表与完整逐手回放
8. Insight 7 节点巡检、全集群 Luban 热重载、逻辑时钟快进 73h 过期与重置清零防复活

---

## 二次开发指南

- **修改策划配置表**：编辑 `excel/Excels/*.xlsx` 后双击运行 `excel\导出配置.bat`，即可一次性同步生成 **服务端 Rust/JSON、Vue TS/JSON、Unity xLua、Cocos 3.8.8 TS/JSON 与 Unity HybridCLR C#/JSON** 五份产物，并通过运维台一键热重载生效。
- **新增客户端协议**：在 `protobuf/client/*.proto` 中按「`Req` 奇数、`Resp/Push` 偶数」规范定义消息 -> 运行 `protobuf\导出协议.bat` 一键同步更新 **Vue、Unity xLua、Cocos 3.8.8 与 Unity HybridCLR** 四端协议 -> 在 `server/common/src/proto/mod.rs` 补充 `ClientRequest` / `ClientMessage` 映射 -> 新增 `Handler -> Service -> Manager / ProtoManager` 并在对应 `xxx_start.rs` 注册至 DI 容器即可。
- **运行 DI 装配测试**：
  ```bat
  docker run --rm -v "%cd%:/workspace" -w /workspace/server simple-rust-actor-builder:local bash -c "cargo test --workspace"
  ```

---

## License

欢迎 Star、Fork 与技术交流，如有架构设计或本地部署问题欢迎提 Issue！
