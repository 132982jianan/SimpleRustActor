# 03. SimpleRustActor Unity 2022 + HybridCLR + protobuf-net 客户端架构设计共识

> **文档状态**：已按共识编码实现并通过全部自动化验收门禁（Unity CLI 零错编译、10 个 Prefab 生成、`HotUpdate.dll.bytes` 编译与 5 项核心闭环自检 100% 通过）  
> **工程路径**：`E:\03_my_github\SimpleRustActor\client_unity_hybirdclr`  
> **参考蓝本**：  
> - 客户端架构与 Unity 工程规范：`E:\03_my_github\SimpleRustActor\client_unity_xlua`（`Boot.unity` + `Resources/*.prefab` + `UIReferenceCollector` + `UIPrefabBuilder` + 模块化 `Modules/{Api,Model,Ctrl,UI}`）  
> - 功能与视觉基线：`E:\03_my_github\SimpleRustActor\client_vue`（Vue 3「清风棋亭」经典五子棋客户端）  
> **核心目标**：基于 **Unity 2022.3.62f3c1**（Built-in RP + UGUI）新建纯 C# 热更新客户端工程，集成 **[focus-creative-games/hybridclr](https://github.com/focus-creative-games/hybridclr)** 原生 C# 热更方案、**[protobuf-net/protobuf-net](https://github.com/protobuf-net/protobuf-net)**（v3.2.x）协议编解码与 **Newtonsoft.Json + Luban `cs-newtonsoft-json`** 配置表管线，1:1 承接 `client_unity_xlua` 的分层架构与全部五子棋业务体验。

---

## 1. 设计目标与范围边界

### 1.1 明确包含（In Scope）

| 维度 | 共识内容 |
| --- | --- |
| **Unity 运行环境与 IL2CPP 策略** | 基于 **Unity `2022.3.62f3c1`**（本机路径 `D:\soft\2022.3.62f3c1`，Built-in RP + UGUI，Api Compatibility Level = `.NET Standard 2.1`）。本机当前仅安装 `Windows Build Support (Mono)`、尚未安装 `Windows Build Support (IL2CPP)`：本次完成 HybridCLR 全套工程接入（AOT/HotUpdate 分层、补充元数据加载器、`link.xml`、热更 DLL 编译与构建工具链），当前阶段以 **Unity Editor 零报错运行 + `HotUpdate.dll.bytes` 编译与加载闭环 + 核心自动化自检** 验收；待通过 Unity Hub 补装 `Windows Build Support (IL2CPP)` 后即可一键执行 `HybridCLR/Generate/All` 并打出 Windows x64 IL2CPP 热更包 |
| **HybridCLR 接入方式** | 通过 Unity UPM Git URL（`Packages/manifest.json` 指向 `focus-creative-games/hybridclr_unity` 固定稳定 tag）接入，保持仓库轻量、遵循官方标准工作流 |
| **资源与热更 DLL 加载** | 延续 `client_unity_xlua` 的轻量原生思路，不引入 YooAsset / Addressables / BestHTTP / DOTween 等重型或商业框架：UI Prefab 沿用 `Assets/Resources/*.prefab`；`HotUpdate.dll.bytes` 与裁剪后 AOT 补充元数据放 `Assets/StreamingAssets/HotUpdateDlls/`；Luban 配置 JSON 放 `Assets/StreamingAssets/Config/Json/`；抽象 `IHotUpdateAssetProvider`，本次实现纯本地 `StreamingAssetsHotUpdateProvider`，清晰预留未来 HTTP 远端热更与 `persistentDataPath` 优先覆盖扩展点 |
| **AOT / HotUpdate 分层边界** | **最小 AOT 底座 + 最大 HotUpdate 业务层**（严格对标 `client_unity_xlua` 的 C# / Lua 边界）：AOT 仅保留启动引导、热更加载、`UIReferenceCollector`、资源/字体/工具、网络加解密传输、`protobuf-net` 与 Luban 基础运行时；`SimpleRustActor.HotUpdate.asmdef` 承载 `GameApp`、`Constant/`、`Core/`、`Net/`、`Proto/`、`Config/` 与全部 9 大业务模块（纯 C# `BaseUI`，不把热更 `MonoBehaviour` 挂载在 Prefab 上） |
| **protobuf-net 协议管线** | 集成 `protobuf-net` **v3.2.x**（`protobuf-net.dll` + `protobuf-net.Core.dll` 放 `Assets/Plugins/ProtobufNet/`），启动期全局设置 `RuntimeTypeModel.Default.AutoCompile = false` 禁用 IL Emit 以全面兼容 IL2CPP / HybridCLR；扩展 `protobuf/导出协议.bat` 新增第 `3/3` 步，通过 `protobuf/gen_csharp_protobuf_net.mjs` 解析 `protobuf/client/*.proto` 自动生成 `[ProtoContract]`/`[ProtoMember]` C# 协议类与强类型 `ProtoMsgRegistry` 到 `HotUpdate/Proto/Gen/` |
| **Newtonsoft.Json + Luban 配置管线** | 通过 Unity 官方 UPM 包 `com.unity.nuget.newtonsoft-json`（`3.2.1`）引入 `Newtonsoft.Json`，同步服务于 Luban 与 `HttpManager` 的 JSON 解析；扩展 `excel/导出配置.bat` 新增第 `4/4` 步（本机 .NET 8 与 Docker 双分支均覆盖），使用 Luban 4.11 `-t client -c cs-newtonsoft-json -d json` 输出 C# 配置代码到 `HotUpdate/Config/Gen/`、输出 JSON 数据到 `StreamingAssets/Config/Json/` |
| **业务架构与 UI 视觉还原** | 1:1 承接 `client_unity_xlua` 的 `GameApp` + `ModuleRegistry` + 9 大 `Modules/{Api,Model,Ctrl,UI}` 架构，并发挥原生 C# 强类型优势升级 `EventBus`、`NetClient` 与 `UIReferenceCollector`；复用适配 `UIPrefabBuilder.cs` 自动生成 `Boot.unity` 与 10 个 `Resources/*.prefab`，1:1 还原「清风棋亭」视觉配色、15×15 棋盘、微软雅黑动态字体与全部业务链路 |
| **零硬编码与常量管理规范** | 参考并升级 `client_unity_xlua/Assets/LuaScripts/Constant/` 机制，在 `AOT/Constant/` 与 `HotUpdate/Constant/` 建立双层常量总包：业务数值一律读 Luban、协议号与类型一律读 `ProtoMsgRegistry`、事件/页面/层级/窗口名/`UIReferenceCollector` 控件 Key/配色/网络参数/热更路径/`PlayerPrefs` Key 全部收口到常量类，彻底杜绝业务代码与 Prefab 构建脚本中的魔法字符串与魔法数字 |

### 1.2 明确排除（Out of Scope）

- 不引入 YooAsset、Addressables、UniTask、BestHTTP、DOTween 等重型或商业第三方框架；
- 本次不实现远端 HTTP 版本清单拉取、差分下载与断点续传（仅在 `IHotUpdateAssetProvider` 接口层预留标准扩展点）；
- 本次不适配 Android / iOS / WebGL 平台打包（保留跨平台兼容的目录与路径抽象，聚焦 Windows x64 + Unity Editor）；
- 不修改服务端协议与 10 容器后端逻辑，严格对齐现有 `protobuf/client/*.proto` 与 `excel/Excels/*.xlsx`。

---

## 2. 技术选型与三端架构对照表

| 架构模块 | `client_vue/`（Vue 3） | `client_unity_xlua/`（Unity + xLua） | `client_unity_hybirdclr/`（Unity + HybridCLR） | 演进与收益 |
| --- | --- | --- | --- | --- |
| **引擎与渲染** | Vue 3 + Vite 6 + CSS | Unity 2022.3.62f3c1 Built-in + UGUI | **Unity 2022.3.62f3c1 Built-in + UGUI** | 与 xLua 版共用 UI 规范与 Prefab 生成体系 |
| **热更新方案** | 浏览器天然热更 | xLua（Lua 5.3 + `xlua.dll`） | **HybridCLR（IL2CPP AOT + 原生 C# 解释器）** | 单语言全栈 C#，零 C#/Lua 跨语言胶水与 `GenCode` 负担，编译期强类型检查 |
| **Protobuf 方案** | `protobufjs` 静态 JS/TS | `starwing/lua-protobuf`（`pb.c` + `pb.bytes`） | **`protobuf-net` v3.2.x + `gen_csharp_protobuf_net.mjs`** | 强类型 `[ProtoContract]` 实体与 `ProtoMsgRegistry`，关闭 `AutoCompile` 规避 IL2CPP Emit |
| **JSON 与配置表** | Luban `typescript-json` | Luban `lua-lua` + `-d lua` | **Luban `cs-newtonsoft-json` + `-d json`（`com.unity.nuget.newtonsoft-json`）** | 强类型配置表代码进 `HotUpdate`，JSON 数据放 `StreamingAssets/Config/Json` 可热更 |
| **HTTP 寻址** | `fetch /game` | C# `HttpManager`（`UnityWebRequest`） | **AOT `HttpManager` + `Newtonsoft.Json` 解析** | 统一反序列化 Portal `/game` 响应，支持默认 `http://127.0.0.1:20000` |
| **长连接与加密** | `WebSocket` + `node-forge` | C# `WebSocketManager` + `CryptClientCodec` | **AOT `WebSocketManager` + `CryptClientCodec`** | 与服务端 `CryptSession`（RSA-1024 SPKI + AES-128-ECB/PKCS7 + varint32）字节级一致 |
| **UI 与控件绑定** | Vue SFC + Pinia | `UIReferenceCollector` + Lua `BaseUI` | **AOT `UIReferenceCollector` + HotUpdate 强类型 `BaseUI`** | Prefab 仅挂 AOT 脚本，热更层纯 C# 驱动，零脚本挂载热更风险 |
| **中文字体** | 系统字体 | `FontManager`（微软雅黑动态字体） | **AOT `FontManager`（微软雅黑动态字体）** | 仓库零字体大文件，聊天与界面中文零乱码 |

---

## 3. 工程目录与程序集拓扑规划

### 3.1 程序集依赖关系（asmdef 边界）

```mermaid
flowchart TB
    subgraph EditorAsm["SimpleRustActor.Editor.asmdef (仅 Editor)"]
        PrefabBuilder["UIPrefabBuilder.cs"]
        HybridBuild["HybridCLRBuildTool.cs"]
        DebugMenu["HotUpdateEditorMenu.cs"]
    end

    subgraph HotUpdateAsm["SimpleRustActor.HotUpdate.asmdef (热更程序集 -> HotUpdate.dll.bytes)"]
        GameApp["GameApp.cs / ModuleRegistry.cs"]
        HotCore["Constant/ + Core/ (BaseUI, UIManager, EventBus, Toast, Waiting)"]
        HotNet["Net/ (NetClient, ProtoCodec, ErrorText) + Proto/Gen/"]
        HotCfg["Config/ (ConfigManager + Luban Gen)"]
        HotMods["Modules/{Clock,Player,Login,Lobby,Chat,Gomoku,Shop,Rank,Replay}"]
    end

    subgraph AOTAsm["SimpleRustActor.AOT.asmdef (常驻主包 AOT)"]
        MainCS["Main.cs"]
        Bootstrap["HotUpdateBootstrap / HotUpdateLoader / IHotUpdateAssetProvider"]
        CoreAOT["ResourceLoader / FontManager / UIReferenceCollector / UIRuntimeHelper / LubanRuntime"]
        NetAOT["CryptClientCodec / HttpManager / WebSocketManager"]
        AOTGen["AOTGenericReferences.cs (HybridCLR Generate)"]
    end

    subgraph ThirdParty["AOT 第三方运行时"]
        HybridRuntime["HybridCLR.Runtime"]
        PbNet["protobuf-net.dll + protobuf-net.Core.dll"]
        Newtonsoft["Newtonsoft.Json (UPM 3.2.1)"]
    end

    EditorAsm --> AOTAsm
    EditorAsm --> HotUpdateAsm
    HotUpdateAsm --> AOTAsm
    HotUpdateAsm --> PbNet
    HotUpdateAsm --> Newtonsoft
    AOTAsm --> HybridRuntime
    AOTAsm --> PbNet
    AOTAsm --> Newtonsoft
    Bootstrap -. "IL2CPP: Assembly.Load + 反射拉起\nEditor: 直跑源码或校验 DLL" .-> GameApp
```

> [!IMPORTANT]
> **单向依赖硬约束**：`SimpleRustActor.AOT` 绝不静态引用 `SimpleRustActor.HotUpdate`；`HotUpdateBootstrap` 仅通过反射加载 `SimpleRustActor.HotUpdate.GameApp` 入口（`Start` / `Update(float)` / `Shutdown`），保证 AOT 主包与热更程序集彻底解耦。

### 3.2 `client_unity_hybirdclr/` 目录结构

```text
client_unity_hybirdclr/
├── Assets/
│   ├── link.xml                                # IL2CPP 防裁剪白名单（protobuf-net / Newtonsoft.Json / AOT / Net / Crypto / UGUI）
│   ├── Editor/
│   │   ├── SimpleRustActor.Editor.asmdef
│   │   ├── Build/
│   │   │   ├── HybridCLRBuildTool.cs           # 一键编译 HotUpdate.dll、同步 StreamingAssets、IL2CPP 模块检测与构建入口
│   │   │   └── HotUpdateEditorMenu.cs          # Editor 调试模式切换（直跑源码 / 校验热更 DLL）与自检命令入口
│   │   └── UI/
│   │       └── UIPrefabBuilder.cs              # 一键生成 Boot.unity 与 10 个 Resources/*.prefab（CLI 批处理可调用）
│   ├── Plugins/
│   │   └── ProtobufNet/
│   │       ├── protobuf-net.dll                # v3.2.x (netstandard2.0 / 2.1)
│   │       ├── protobuf-net.Core.dll           # v3.2.x (netstandard2.0 / 2.1)
│   │       └── (按需补齐的 netstandard 兼容依赖 DLL，避免与 Unity 2022 BCL 冲突)
│   ├── Resources/                              # 由 UIPrefabBuilder 自动生成，仅挂载 AOT 的 UIReferenceCollector
│   │   ├── LoginUI.prefab
│   │   ├── LobbyUI.prefab
│   │   ├── GomokuRoomUI.prefab
│   │   ├── DrawOfferModalUI.prefab
│   │   ├── GameOverModalUI.prefab
│   │   ├── ShopModalUI.prefab
│   │   ├── RankModalUI.prefab
│   │   ├── ReplayModalUI.prefab
│   │   ├── ToastUI.prefab
│   │   └── WaitingUI.prefab
│   ├── Scenes/
│   │   └── Boot.unity                          # 唯一启动场景（Main Camera + EventSystem + Main 根节点）
│   ├── StreamingAssets/                        # 热更与可覆盖数据统一出口（构建/工具自动同步）
│   │   ├── HotUpdateDlls/
│   │   │   ├── HotUpdate.dll.bytes             # SimpleRustActor.HotUpdate.dll 编译产物
│   │   │   └── AOT/                            # IL2CPP Generate 产出的裁剪后补充元数据 DLL（*.dll.bytes）
│   │   └── Config/
│   │       └── Json/                           # Luban 导出的客户端 JSON 数据（tbglobalconfig / tbrankconfig / tbshopconfig）
│   └── Scripts/
│       ├── AOT/                                # 常驻主包 AOT 代码（不热更）
│       │   ├── SimpleRustActor.AOT.asmdef
│       │   ├── Main.cs                         # 启动入口：预热底座 -> 启动 HotUpdateBootstrap -> 驱动 Update/Quit
│       │   ├── Constant/                       # AOT/HotUpdate/Editor 三层共享常量总包（单源唯一真相）
│       │   │   ├── HotUpdateConst.cs           # 热更程序集名、入口类/方法名、StreamingAssets 路径与后缀、EditorPrefs 开关 Key
│       │   │   ├── NetConst.cs                 # 默认 Portal 地址、/game 路由、HTTP 超时、心跳周期、RSA/AES 加密参数
│       │   │   ├── UIThemeConst.cs             # 「清风棋亭」全套色值、1280×720 画布参数、字体回退表、棋盘几何与星位常量
│       │   │   └── TimeConst.cs                # Asia/Shanghai UTC+8 偏移、时间格式模板常量
│       │   ├── HotUpdate/
│       │   │   ├── IHotUpdateAssetProvider.cs  # 热更字节流读取抽象（DLL + Config JSON，预留 HTTP 远端扩展点）
│       │   │   ├── StreamingAssetsHotUpdateProvider.cs # 本地 StreamingAssets 实现
│       │   │   ├── HotUpdateLoader.cs          # 加载 AOT 补充元数据 + 加载 HotUpdate.dll + 提供热更配置 JSON 读取
│       │   │   └── HotUpdateBootstrap.cs       # 配置 protobuf-net AutoCompile=false、双模式拉起并持有 GameApp 回调委托
│       │   ├── Core/
│       │   │   ├── Singleton.cs                # 纯 C# 单例基类
│       │   │   ├── MonoSingleton.cs            # Mono 单例基类
│       │   │   ├── ResourceLoader.cs           # Resources 同步/异步加载与实例化
│       │   │   ├── FontManager.cs              # 微软雅黑动态字体供应
│       │   │   ├── UIReferenceCollector.cs     # 语义 Key 控件引用收集器（新增泛型 Get<T>）
│       │   │   ├── UIRuntimeHelper.cs          # Asia/Shanghai 时间格式化、棋盘纹理与棋子 Sprite 程序化生成
│       │   │   └── LubanRuntime.cs             # Luban cs-newtonsoft-json 极简运行时（BeanBase / SerializationException / StringUtil）
│       │   ├── Network/
│       │   │   ├── CryptClientCodec.cs         # RSA-1024 SPKI DER + PKCS1 + AES-128-ECB/PKCS7 + varint32 分帧
│       │   │   ├── HttpManager.cs              # UnityWebRequest GET Portal /game
│       │   │   └── WebSocketManager.cs         # ClientWebSocket 异步收发 + 握手状态机 + 主线程队列派发
│       │   └── Generated/
│       │       └── AOTGenericReferences.cs     # HybridCLR Generate 自动生成（含 protobuf-net / 集合泛型占位）
│       └── HotUpdate/                          # 纯 C# 热更新代码（编译为 HotUpdate.dll.bytes）
│           ├── SimpleRustActor.HotUpdate.asmdef
│           ├── GameApp.cs                      # 最外层热更启动类（Start / Update / Shutdown）
│           ├── Constant/                       # 对标 client_unity_xlua/Constant，HotUpdate 与 Editor 共享（零魔法值）
│           │   ├── EventConst.cs               # 全量内部领域事件标识常量（统一 XxxEvent，对标 EventConst.lua）
│           │   ├── ScreenConst.cs              # 顶层页面路由枚举（Login / Lobby / Room）
│           │   ├── ToastKindConst.cs           # Toast 样式枚举（Info / Ok / Error）
│           │   ├── UIOrderConst.cs             # 层级常量（MainBase=100, ModalBase=1000, Toast=10000, Waiting=20000, WaitingBox=30000）
│           │   ├── UIWindowConst.cs            # 全部 10 个 UI 窗口 / Resources Prefab 名称常量（UIPrefabBuilder 与 UIManager 共用）
│           │   ├── UIRefKeyConst.cs            # 全部 10 个 Prefab 的 UIReferenceCollector 控件语义 Key（构建与运行时共享）
│           │   ├── StorageKeyConst.cs          # PlayerPrefs 持久化键名常量（上次账号、Portal 地址等）
│           │   └── GameConst.cs                # 客户端交互常量（Toast 停留时长、回放自动步进间隔、时钟刷新周期、随机账号前缀等）
│           ├── Core/
│           │   ├── BaseUI.cs                   # 纯 C# UI 基类：Get<T>(key)、AddClickListener、AddEventListener 自动注销
│           │   ├── UIManager.cs                # ShowWindow / HideWindow / HideAllWindow / sortingOrder 管理
│           │   ├── EventBus.cs                 # 强类型事件总线（避免装箱与字符串错拼）
│           │   ├── FormatUtil.cs               # 无状态格式化工具（价格/积分/终局原因/棋谱步骤/Trim）
│           │   ├── ToastManager.cs             # 堆叠式三色 Toast 提示管理
│           │   └── WaitingManager.cs           # 登录/重连防穿透遮罩
│           ├── Net/
│           │   ├── NetClient.cs                # WS 托管 + 10s 心跳 + 泛型强类型 AddMsgListener<T> / Send<T>
│           │   ├── ProtoCodec.cs               # protobuf-net 编解码封装（ClientMsg 拆封包 + 无反射泛型派发）
│           │   └── ErrorText.cs                # ErrorCode -> 中文提示（读取 Luban chatMaxContentLen）
│           ├── Proto/
│           │   └── Gen/                        # 仅存放 protobuf/导出协议.bat 自动生成产物
│           │       ├── ProtoModels.cs          # 全部 [ProtoContract] 实体与枚举定义
│           │       └── ProtoMsgRegistry.cs     # MsgId <-> Type 双向映射表（零硬编码路由）
│           ├── Config/
│           │   ├── Gen/                        # Luban cs-newtonsoft-json 自动生成代码（Tables / TbGlobalConfig / TbRankConfig / TbShopConfig）
│           │   └── ConfigManager.cs            # 通过 HotUpdateLoader 读取 JSON 并提供统一只读配置查询
│           └── Modules/                        # 1:1 对标 client_unity_xlua & server/game/src/modules/
│               ├── ModuleRegistry.cs           # 统一注册 UI 与初始化/Tick 驱动所有业务模块（打破 Ctrl <-> UI 循环依赖）
│               ├── Clock/{Model,Ctrl}/         # 分布式逻辑时钟
│               ├── Player/{Model,Ctrl}/        # 玩家档案与资产
│               ├── Login/{Api,Model,Ctrl,UI}/  # Portal 寻址、加密登录与跨服会话
│               ├── Lobby/{Api,Model,Ctrl,UI}/  # 大厅与快速匹配
│               ├── Chat/{Api,Model,Ctrl}/      # 房间聊天
│               ├── Gomoku/{Api,Model,Ctrl,UI}/ # 15×15 五子棋对弈、求和与终局结算
│               ├── Shop/{Api,Model,Ctrl,UI}/   # 上海逻辑日限购商城
│               ├── Rank/{Api,Model,Ctrl,UI}/   # 双维度排行榜
│               └── Replay/{Api,Model,Ctrl,UI}/ # 72 逻辑小时棋谱回放
├── Tools/
│   └── fetch_protobuf_net.ps1                  # 可复现拉取指定版本 protobuf-net v3.2.x NuGet DLL 脚本
├── Packages/
│   └── manifest.json                           # Built-in + ugui + com.unity.nuget.newtonsoft-json (3.2.1) + hybridclr_unity Git URL
└── ProjectSettings/                            # Unity 2022.3.62f3c1 配置（.NET Standard 2.1、RunInBackground=true、insecureHttpOption=AlwaysAllowed）
```

### 3.3 跨仓库同步改动清单

| 文件 / 目录 | 变更说明 |
| --- | --- |
| `protobuf/gen_csharp_protobuf_net.mjs` | 新增 Node 脚本（与 `gen_lua_proto_defs.mjs` 同源），解析 `protobuf/client/*.proto` 生成 `[ProtoContract]` C# 实体、枚举与 `ProtoMsgRegistry.cs` |
| `protobuf/导出协议.bat` | 保留原 `1/3`（Vue）与 `2/3`（Unity xLua）；新增 `3/3` 调用 `gen_csharp_protobuf_net.mjs` 输出至 `client_unity_hybirdclr/Assets/Scripts/HotUpdate/Proto/Gen/` |
| `excel/导出配置.bat` | 保留原 `1/4`（服务端 Rust/JSON）、`2/4`（Vue TS/JSON）、`3/4`（Unity xLua）；新增 `4/4`（本机 .NET 8 与 Docker 分支均同步）调用 Luban 4.11 `-t client -c cs-newtonsoft-json -d json` 输出至 `client_unity_hybirdclr` |
| `.gitignore` | 新增 `client_unity_hybirdclr/` 的 Unity 标准忽略规则（`Library/`、`Temp/`、`Logs/`、`Obj/`、`Builds/`、`HybridCLRData/`、`UserSettings/`、`*.csproj`、`*.sln`；保留 `Assets/Plugins/ProtobufNet/*.dll` 便于拉库即开即跑） |

---

## 4. HybridCLR 集成与热更新启动机制

### 4.1 HybridCLR 配置要点

1. **UPM 接入**（`Packages/manifest.json`）：
   ```json
   "com.code-philosophy.hybridclr": "https://gitee.com/focus-creative-games/hybridclr_unity.git#v9.2.1"
   ```
   （与 GitHub `focus-creative-games/hybridclr_unity#v9.2.1` 同 commit `24bffad5f5`，已于 `HybridCLRSettings.asset` 锁定 `hotUpdateAssemblies = ["SimpleRustActor.HotUpdate"]`）。
2. **AOT 补充元数据列表（`LoadMetadataForAOTAssembly`）**：
   - 当运行在 IL2CPP 平台（`#if !UNITY_EDITOR` 且检测到 `StreamingAssets/HotUpdateDlls/AOT/` 下存在元数据文件）时，先调用 `HybridCLR.RuntimeApi.LoadMetadataForAOTAssembly(dllBytes, HomologousImageMode.SuperSet)` 加载以下核心 AOT 裁剪元数据：
     - `mscorlib.dll`、`System.dll`、`System.Core.dll`
     - `Newtonsoft.Json.dll`
     - `protobuf-net.dll`、`protobuf-net.Core.dll`
     - `SimpleRustActor.AOT.dll`
   - 元数据清单通过 `AOTGenericReferences.PatchedAOTAssemblyList` 自动对齐，避免手写遗漏。
3. **热更入口与生命周期桥接（`HotUpdateBootstrap.cs`）**：
   - 启动序列：
     1. 强制执行 `RuntimeTypeModel.Default.AutoCompile = false`（确保 `protobuf-net` 绝不触发 `Reflection.Emit`）；
     2. 初始化 `IHotUpdateAssetProvider`（默认 `StreamingAssetsHotUpdateProvider`，预留未来替换为 `HttpHotUpdateProvider`）；
     3. 决定热更程序集来源：
        - **IL2CPP / Standalone 运行期**：先加载 AOT 补充元数据，再读取 `HotUpdateDlls/HotUpdate.dll.bytes` 并执行 `Assembly.Load(dllBytes)`；
        - **Unity Editor 双模式**：
          - 默认**直跑源码模式**：从 `AppDomain.CurrentDomain.GetAssemblies()` 直接定位 `SimpleRustActor.HotUpdate`，改代码点 Play 秒级迭代、IDE 断点调试无障碍；
          - 可选**热更字节自检模式**（通过菜单 `Tools/SimpleRustActor/HotUpdate/Verify Compiled DLL On Play` 开启）：启动前同步校验 `StreamingAssets/HotUpdateDlls/HotUpdate.dll.bytes` 存在性与 PE 元数据可读性，确保与热更产物保持一致。
     4. 反射获取 `SimpleRustActor.HotUpdate.GameApp`，绑定 `Start()`、`Update(float dt)`、`Shutdown()` 三个委托并在 `Main.cs` 的 `Start` / `Update` / `OnApplicationQuit` 驱动。

### 4.2 本机 IL2CPP 环境现状与构建脚本设计

- **现状确认**：本机 `D:\soft\2022.3.62f3c1` 当前仅安装了 `Windows Build Support (Mono)`，尚未安装 `Windows Build Support (IL2CPP)`。
- **`HybridCLRBuildTool.cs` 分层能力**：
  1. `Tools/SimpleRustActor/Build/Compile HotUpdate DLL (Win64)`：
     - 若本机已安装 IL2CPP 且已完成 `HybridCLR/Installer`，直接调用 `HybridCLR.Editor.Commands.CompileDllCommand.CompileDll(BuildTarget.StandaloneWindows64)` 并同步 `HotUpdate.dll.bytes` 与裁剪 AOT 元数据至 `Assets/StreamingAssets/HotUpdateDlls/`；
     - 若当前尚未安装 IL2CPP 模块，提供兼容编译回退（通过 Unity `PlayerBuildInterface.CompilePlayerScripts` 针对 `StandaloneWindows64` 编译 `SimpleRustActor.HotUpdate.dll` 并输出 `Assets/StreamingAssets/HotUpdateDlls/HotUpdate.dll.bytes`），确保无 IL2CPP 模块时仍可闭环验证热更 DLL 产出与字节加载！
  2. `Tools/SimpleRustActor/Build/Build Windows x64 (IL2CPP + HybridCLR)`：
     - 自动检测 `Editor\Data\PlaybackEngines\WindowsStandaloneSupport\Variations\win64_player_*_il2cpp`；
     - 未安装时输出明确 Unity Hub 安装指引并终止；
     - 已安装后自动串联：`HybridCLR.Editor.Commands.PrebuildCommand.GenerateAll()` → 拷贝 `HotUpdate.dll.bytes` & 补充元数据 DLL → 切换 ScriptingBackend 为 `IL2CPP` → 输出 `Builds/Win64_IL2CPP/SimpleRustActor.exe`。

---

## 5. `protobuf-net` v3.2.x 集成与导出管线设计

### 5.1 IL2CPP + HybridCLR 兼容性关键约束

`protobuf-net` v3.2.x 在原生 .NET JIT 下默认尝试使用 `System.Reflection.Emit` 动态生成序列化 IL，这在 Unity IL2CPP 下会触发 `NotSupportedException` / `ExecutionEngineException`。本项目通过以下 4 条硬规范彻底规避：

1. **禁用运行时 IL Emit**：在 `HotUpdateBootstrap` 入口最先执行 `ProtoBuf.Meta.RuntimeTypeModel.Default.AutoCompile = false;`，让 `protobuf-net` 走纯解释/反射序列化器，与 IL2CPP 和 HybridCLR 解释器 100% 兼容。
2. **避免跨 AOT 边界的泛型序列化调用**：
   - `ProtoCodec.cs` 统一使用非泛型接口 `RuntimeTypeModel.Default.Serialize(stream, message)` 与 `RuntimeTypeModel.Default.Deserialize(stream, null, messageType)`（`Type` 从 `ProtoMsgRegistry` 查表获得）；
   - 彻底规避 `Serializer.Deserialize<THotUpdate>(stream)` 在 AOT 侧找不到热更类型泛型特化实现的问题。
3. **proto3 线协议语义字节级对齐**：
   - 现有 `protobuf/client/*.proto` 全部为纯 proto3（仅含标量 `int32`/`int64`/`string`/`bool`/`bytes`、顶级 `enum`、`repeated` 与顶级 `message` 引用，无 `oneof`、`map`、嵌套类型）；
   - 生成的 `[ProtoContract]` 类遵循：
     - 字段统一标注 `[ProtoMember(tag)]`（对于 `string` 字段初始化为 `""`、`bytes` 字段初始化为 `Array.Empty<byte>()`、`repeated` 字段初始化为 `new List<T>()`，杜绝反序列化后访问空集合报 `NullReferenceException`）；
     - 枚举标注 `[ProtoContract]` 与 `[ProtoEnum(Value = ...)]`，数值与 proto 定义严格一致；
     - 零值省略与默认值解析与 Rust `prost` / Vue `protobufjs` / Unity `lua-protobuf` 保持线协议 100% 互通。
4. **防裁剪白名单（`Assets/link.xml`）**：
   - 完整保留 `protobuf-net`、`protobuf-net.Core`、`Newtonsoft.Json`、`SimpleRustActor.AOT` 及核心反射/网络/加密命名空间。

### 5.2 协议自动导出管线（`protobuf/导出协议.bat` 新增第 3 步）

- 新增 `protobuf/gen_csharp_protobuf_net.mjs`（基于本机已有 Node.js，零 `.NET SDK` / `protogen` 外部依赖），扫描 `protobuf/client/*.proto` 自动生成：
  1. `HotUpdate/Proto/Gen/ProtoModels.cs`（命名空间 `SimpleRustActor.HotUpdate.Proto`）：全部 `enum` 与 `[ProtoContract]` `message` 类及字段中文注释；
  2. `HotUpdate/Proto/Gen/ProtoMsgRegistry.cs`：编译期静态字典 `MsgId -> Type` 与 `Type -> MsgId`，使业务层发送只需 `NetClient.Send(new GomokuMoveReq { X = x, Y = y })`、监听只需 `NetClient.AddMsgListener<GomokuMovePush>(OnMovePush)`，**彻底消除手工传 `MsgId` 匹配错位与字符串硬编码**。

---

## 6. `Newtonsoft.Json` 与 Luban 配置表管线设计

### 6.1 `excel/导出配置.bat` 新增第 `4/4` 步

同步在脚本的 **本机 .NET 8** 与 **Docker 自动降级** 两条分支中追加第 4 步：

```bat
dotnet "%LUBAN_DLL%" ^
    -t client ^
    -c cs-newtonsoft-json ^
    -d json ^
    --conf "%LUBAN_CONF%" ^
    -x outputDataDir="%UNITY_CS_DATA_OUT%" ^
    -x outputCodeDir="%UNITY_CS_CODE_OUT%"
```

- `UNITY_CS_CODE_OUT`：`client_unity_hybirdclr\Assets\Scripts\HotUpdate\Config\Gen`
- `UNITY_CS_DATA_OUT`：`client_unity_hybirdclr\Assets\StreamingAssets\Config\Json`

### 6.2 极简 Luban 运行时与配置接入

- 检查项目内置 `excel/Tools/Luban/Templates/cs-newtonsoft-json/{bean,table,tables}.sbn` 可知，生成代码仅依赖 `Newtonsoft.Json.Linq`（`JArray` / `JObject` / `JToken`）与 `Luban` 命名空间下的极简基类（`BeanBase`、`SerializationException`、`StringUtil`）。
- 在 AOT 层内置极简 `Assets/Scripts/AOT/Core/LubanRuntime.cs`（约 60 行，零外部依赖），同时通过 UPM `com.unity.nuget.newtonsoft-json` (`3.2.1`) 提供 `Newtonsoft.Json`。
- HotUpdate 层 `ConfigManager.cs` 启动时通过 `HotUpdateLoader.ReadConfigText(fileName)` 从 `StreamingAssets/Config/Json/{fileName}.json` 加载并 `JArray.Parse`，实例化 Luban 生成的 `cfg.Tables`，对外提供强类型只读属性 `Global`、`Rank`、`Shop`，完全复刻 `client_unity_xlua` 对 3 张表（`TbGlobalConfig` / `TbRankConfig` / `TbShopConfig`）的全部动态读取，零硬编码业务常量。

---

## 7. HotUpdate 业务架构、场景与 UI 还原方案

### 7.1 模块职责与 C# 强类型升级（1:1 承接 `client_unity_xlua`）

```mermaid
flowchart LR
    Main["AOT Main.cs"] --> Boot["AOT HotUpdateBootstrap"]
    Boot --> App["HotUpdate GameApp"]
    App --> Cfg["ConfigManager (Luban JSON)"]
    App --> Net["NetClient + ProtoCodec (protobuf-net)"]
    App --> UIM["UIManager / Toast / Waiting"]
    App --> Reg["ModuleRegistry (9 大业务模块)"]

    Reg --> Mods["Clock / Player / Login / Lobby / Chat / Gomoku / Shop / Rank / Replay"]
    Mods <--> Net
    Mods <--> EB["强类型 EventBus"]
    Mods --> UIM
    Net <--> WSM["AOT WebSocketManager + CryptClientCodec"]
    Mods <--> HTTP["AOT HttpManager + Newtonsoft.Json"]
    UIM --> RES["AOT ResourceLoader + UIReferenceCollector"]
```

相对 `client_unity_xlua`，HotUpdate C# 层在保持相同模块边界（`Api` / `Model` / `Ctrl` / `UI`）的前提下引入 4 项原生 C# 强类型提升：
1. **泛型 `UIReferenceCollector.Get<T>(string key)`**：替代 Lua 的 `GetComponentByKey(key, typeof(...))`，UI 绑定写法简洁且零反射字符串错误；
2. **泛型 `NetClient.AddMsgListener<T>(Action<T>)` & `NetClient.Send<T>(T msg)`**：基于 `ProtoMsgRegistry` 自动映射 `Type <-> MsgId`，收发协议全链路编译期类型安全；
3. **泛型 `EventBus`**：使用值类型事件结构体或强类型回调注册，模块间解耦通知零装箱、零参数顺序错位，并在 `BaseUI.OnClose()` 自动注销全部监听；
4. **原生 `long`（64 位整型）**：无缝承载 `playerId`/`roomId`/`beans`/`serverTime`/`replayId`/`timestamp`。

### 7.2 零硬编码与双层常量管理规范（参考 `client_unity_xlua/Constant`）

为了彻底杜绝魔法字符串与魔法数字散落各处，工程严格遵循**“配置进 Luban、协议进 Registry、不变工程/交互常量全入 Constant”**的三分归口原则：

| 归口层级 | 存放位置 | 管控内容与约束 |
| --- | --- | --- |
| **业务与玩法可调数值** | Luban 配置表（`ConfigManager`） | 默认区服 ID/名称、入场费、胜负积分、棋盘边长、回放保留小时、房聊保留条数与最大字符数、初始积分、排行榜 Tab 与 `defaultLimit`、商城货架与限购——**严禁在代码里写死** |
| **协议号与消息类型** | `HotUpdate/Proto/Gen/`（自动生成） | 全部 `MsgId`、`ErrorCode`、业务枚举与 `ProtoMsgRegistry`（`MsgId <-> Type` 映射）——业务层零手工写消息号数字或 proto 类型名字符串 |
| **跨层共享常量（AOT + HotUpdate + Editor）** | `Scripts/AOT/Constant/` | `HotUpdateConst`（程序集/反射入口/路径/后缀）、`NetConst`（默认 Portal 地址、`/game`、超时、10s 心跳、RSA-1024/AES-128 参数）、`UIThemeConst`（「清风棋亭」全套色值、1280×720 画布基准、动态字体族、棋盘网格/星位几何）、`TimeConst`（UTC+8 与日期格式模板） |
| **热更业务与 UI 常量（HotUpdate + Editor）** | `Scripts/HotUpdate/Constant/` | 1:1 承接 `client_unity_xlua/Assets/LuaScripts/Constant/` 并进一步补全：`EventConst`、`ScreenConst`、`ToastKindConst`、`UIOrderConst`、`UIWindowConst`、`UIRefKeyConst`（按 10 个 Prefab 分组的 `UIReferenceCollector` 控件 Key，使 `UIPrefabBuilder` 与 `BaseUI.Get<T>()` 编译期共享同一份常量，杜绝拼错与漂移）、`StorageKeyConst`（`PlayerPrefs` Key）、`GameConst`（Toast 停留 3.6s、回放步进 0.6s、时钟周期 1.0s、随机账号前缀与范围） |

### 7.3 场景、Prefab 与「清风棋亭」视觉规范

完全沿用 `client_unity_xlua` 验证成熟的方案：
- **唯一场景**：`Assets/Scenes/Boot.unity`（`Main Camera` 背景色取 `UIThemeConst.BgPrimary`，`EventSystem`、`Main` 根节点挂载 `Main.cs`）；
- **10 个独立 Canvas Prefab**（由 `UIPrefabBuilder.cs` 自动生成，窗口名取 `UIWindowConst`、控件绑定 Key 取 `UIRefKeyConst`、配色取 `UIThemeConst`，在 Unity Editor 可随时打开直观微调）：
  - 主界面（`UIOrderConst.MainBase = 100+`）：`LoginUI`、`LobbyUI`、`GomokuRoomUI`
  - 业务弹窗（`UIOrderConst.ModalBase = 1000+`）：`DrawOfferModalUI`、`GameOverModalUI`、`ShopModalUI`、`RankModalUI`、`ReplayModalUI`
  - 全局浮层：`ToastUI`（`UIOrderConst.Toast = 10000+`）、`WaitingUI`（`UIOrderConst.Waiting = 20000`）
- **视觉与交互 1:1 复刻**：
  - 「清风棋亭」配色体系（全部收敛于 `UIThemeConst`：深石板蓝 `#0F172A`/`#1E293B`、金琥珀 `#F59E0B`、玉青 `#34D399`、红点/危险 `#EF4444`、木纹棋盘 `#E5B974` + 网格 `#5B3B14` + 5 星位 `#4B2F0E`、黑白棋子）；
  - 16:9（`1280×720` `ScaleWithScreenSize` Match=0.5）自适应布局；
  - 微软雅黑动态中文字体 + `PlayerPrefs`（`StorageKeyConst`）记忆上次账号与 Portal 地址（留空默认 `NetConst.DefaultPortalUrl`）。

### 7.4 全链路业务功能核对矩阵

严格复刻并覆盖全部 7 大业务链路与 17 个下行协议（与 `02_Unity_xLua_客户端架构设计.md` 第 8 节完全一致）：
1. **登录与跨服占位**：HTTP `GET /game` → WS RSA/AES 握手 → `AccountLogin` → `SectorList` → `PlayerLogin` → `PlayerLoginFinishPush`（支持断线重连自动进房恢复棋盘与房聊、顶号互踢弹窗返回登录页）；
2. **心跳与逻辑时钟**：10s 周期 `HeartBeatReq/Resp`、`GameTimeSyncPush`、`PlayerDayChangedPush`，每秒刷新 `Asia/Shanghai` 逻辑时钟；
3. **快速匹配与退豆**：`GomokuMatchStart` / `GomokuMatchCancel` / `GomokuMatchSuccessPush`；
4. **15×15 对弈与房聊**：`GomokuRoomSnapshotPush` / `GomokuMove` / `GomokuResign` / `GomokuDrawOffer` / `GomokuDrawRespond` / `GomokuDrawResultPush` / `GomokuPlayerStatusPush` / `GomokuGameOverPush` / `ChatSend` / `ChatMessagePush`；
5. **棋亭商城**：`ShopList` / `ShopBuy` / `ShopShelfPush`（上海逻辑日限购、免费领豆与模拟购豆）；
6. **双维度排行榜**：`RankList`（积分榜 / 豆子榜 Tab 动态读取 `TbRankConfig`）；
7. **72h 棋谱回放**：`GomokuReplayList` / `GomokuReplayPlay`（起点 / 上一步 / 0.6s 自动播放-暂停 / 下一步 / 终局）。

---

## 8. 分阶段实施计划与自动化验收门禁

审核通过后，按以下 6 个里程碑顺序推进：

1. **阶段一：工程骨架、UPM 与第三方运行时初始化**
   - 创建 `client_unity_hybirdclr/` Unity 2022.3.62f3c1 工程结构、`Packages/manifest.json`（含 `hybridclr_unity` 与 `com.unity.nuget.newtonsoft-json`）、`Assets/link.xml`、`ProjectSettings/` 与 `.gitignore`；
   - 运行 `Tools/fetch_protobuf_net.ps1` 引入 `protobuf-net` v3.2.x 运行时 DLL 至 `Assets/Plugins/ProtobufNet/`。
2. **阶段二：协议与 Luban 导表管线升级**
   - 编写 `protobuf/gen_csharp_protobuf_net.mjs` 并升级 `protobuf/导出协议.bat`（`3/3`），生成 `HotUpdate/Proto/Gen/`；
   - 升级 `excel/导出配置.bat`（`4/4`），生成 `HotUpdate/Config/Gen/` 与 `StreamingAssets/Config/Json/`。
3. **阶段三：AOT 底座与 HybridCLR 热更引导层**
   - 实现 `SimpleRustActor.AOT` 全部底座（`Main`、`IHotUpdateAssetProvider`、`StreamingAssetsHotUpdateProvider`、`HotUpdateLoader`、`HotUpdateBootstrap`、`ResourceLoader`、`FontManager`、`UIReferenceCollector`、`UIRuntimeHelper`、`LubanRuntime`、`CryptClientCodec`、`HttpManager`、`WebSocketManager`）。
4. **阶段四：Editor UI 生成器与热更构建工具链**
   - 实现 `UIPrefabBuilder.cs`、`HybridCLRBuildTool.cs`、`HotUpdateEditorMenu.cs`，通过 Unity CLI 自动生成 `Boot.unity` 与全部 10 个 `Resources/*.prefab`。
5. **阶段五：HotUpdate 纯 C# 核心框架与 9 大业务模块**
   - 实现 `GameApp`、`Constant/*`、`Core/*`、`Net/*`、`Config/ConfigManager`、`Modules/ModuleRegistry` 与全部 9 大业务模块（`Clock` / `Player` / `Login` / `Lobby` / `Chat` / `Gomoku` / `Shop` / `Rank` / `Replay`）。
6. **阶段六：全套自动化验收门禁**
   - **验收项 ①（双导表脚本）**：`protobuf\导出协议.bat` 与 `excel\导出配置.bat` 均可一键零错执行，原有 Vue / Server / Unity xLua 产物零回归，新增 Unity HybridCLR 产物齐全；
   - **验收项 ②（Unity CLI 零错编译与 Prefab 生成）**：`Unity.exe -batchmode -quit` 零 C# 编译报错，自动完成 `Boot.unity` 与 10 个 `Resources/*.prefab` 生成；
   - **验收项 ③（热更 DLL 编译产出）**：通过 CLI 执行 `HybridCLRBuildTool` 成功产出 `Assets/StreamingAssets/HotUpdateDlls/HotUpdate.dll.bytes` 且元数据完整可读；
   - **验收项 ④（核心闭环自动化自检）**：在 Unity CLI 批处理下执行自检方法，验证：
     - `RuntimeTypeModel.Default.AutoCompile == false` 下 `protobuf-net` 对 `ClientMsg` 及核心请求/推送协议的往返编解码（含 `int64`、`enum`、`repeated`、`bytes`）零报错且字节一致；
     - `ConfigManager` 读取 `StreamingAssets/Config/Json/*.json` 并正确解析 `TbGlobalConfig` / `TbRankConfig` / `TbShopConfig`；
     - `CryptClientCodec` RSA-1024 + AES-128-ECB/PKCS7 + varint32 握手与分帧加解密闭环通过；
     - `HotUpdateBootstrap` 反射定位 `GameApp` 入口与 `ModuleRegistry` 全部 8 个 UI 窗口注册完整；
     - 编码自查确认业务代码与 `UIPrefabBuilder` 零魔法字符串/魔法数字硬编码（事件、窗口名、控件 Key、色值、网络/热更路径、持久化 Key 均收口至 `Constant/`，业务数值均走 Luban `ConfigManager`）；
   - **验收项 ⑤（IL2CPP 实机打包就绪检查）**：若本机已补装 `Windows Build Support (IL2CPP)`，自动追加执行 `HybridCLR/Generate/All` + Windows x64 IL2CPP 实机打包验收；若尚未补装，则验证构建脚本能准确识别环境并给出清晰安装指引，待补装后一键直出。

---

> 请审阅以上架构设计共识。如有任何需要调整的模块、依赖、目录结构或验收门禁请直接提出；确认无误后我将正式按上述方案开始编码实施。
