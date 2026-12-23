# 02. SimpleRustActor Unity 2022 + xLua + lua-protobuf 客户端架构设计共识

> **文档状态**：已按共识编码实现并通过全部 4 项自动化验收  
> **工程路径**：`E:\03_my_github\SimpleRustActor\client_unity_xlua`  
> **参考蓝本**：  
> - 功能与视觉基线：`E:\03_my_github\SimpleRustActor\client_vue`（Vue 3「清风棋亭」经典五子棋客户端）  
> - Unity 框架结构：`E:\02_my_gitcode\jingziqi\jingziqi_project\client\Assets`（`Boot.unity` + `Resources/*.prefab` + `Cover` 节点约定 + `UIManager` / `ResourceLoader` / `ToastManager` / `WaitingUI` 轻量架构）  
> **核心目标**：基于 **Unity 2022.3.62f3c1**（Built-in RP + UGUI）新建客户端工程，集成腾讯 **[Tencent/xLua](https://github.com/Tencent/xLua)**（Lua 5.3）与 **[starwing/lua-protobuf](https://github.com/starwing/lua-protobuf)**，1:1 复刻 Vue 客户端的全部功能与「清风棋亭」视觉体验，并同步补齐 **Unity 端（Luban Lua）与 Vue 端（Luban TS+JSON）** 的配置表接入。

---

## 1. 设计目标与范围边界

### 1.1 明确包含（In Scope）

| 维度 | 共识内容 |
| --- | --- |
| **Unity 运行环境** | Unity `2022.3.62f3c1`（本机路径 `D:\soft\2022.3.62f3c1`），Built-in RP + UGUI，聚焦 **Windows x64**（Unity Editor 可直接点 Play 运行 + 可构建可运行的 Windows x64 Standalone 包） |
| **xLua + lua-protobuf** | 基于官方 `Tencent/xLua`（Lua 5.3，原生 64 位整数）与 `starwing/lua-protobuf`（`pb.c`），使用本机 VS2019 + CMake 现场编译内置 `luaopen_pb` 的 `x86_64/xlua.dll`，保留完整可复现构建脚本 |
| **C# / Lua 职责分层** | **C# 底座**（零第三方商业插件）：`Main`、`LuaManager`、`ResourceLoader`、`HttpManager`、`WebSocketManager`、`CryptClientCodec`（.NET 原生 `ClientWebSocket` + `RSA`/`Aes` + `varint32` 分帧）；**Lua 业务层**：`lua-protobuf` 编解码、心跳、`UIManager`、`ToastManager`、`WaitingUI`、`ConfigManager`、`GameStore` 与全部 UI 界面逻辑 |
| **协议导出管线** | 扩展 `protobuf/导出协议.bat`：保留 Vue `pbjs/pbts` 导出，同时调用本机 `protoc` 导出单个二进制描述集 `game_proto.pb.bytes`（供 `pb.load()` 加载）并自动生成 `ProtoDefs.lua`（覆盖全部 `MsgId`、`ErrorCode` 与业务 enum 常量） |
| **Luban 配置表双端接入** | ① 扩展 `excel/导出配置.bat` 新增第 3 步，使用 Luban 4.11 `-t client -c lua-lua -d lua`（支持本机 .NET 8 / Docker 自动降级）导出 Lua Schema 与数据表到 `client_unity_xlua` 并在 Lua 侧接入；② 同步将已导出的 TS+JSON 配置表（`client_vue/src/config/gen/schema.ts` + `json`）接入现有 Vue 客户端，消除双端所有硬编码常量 |
| **UI 搭建与视觉还原** | 参考 `jingziqi` 模式，通过 Editor 工具脚本自动生成可编辑的 `Boot.unity` 与 `Assets/Resources/*.prefab`（独立 `Canvas` + `Cover/...` 层级）；按 16:9（`1280×720` 自适应）完整还原「清风棋亭」配色、15×15 棋盘（星位/黑白棋子/最新落子红点）、3 个主界面 + 3 个弹窗 + 求和/结算弹窗 + 逻辑时钟 + Toast；采用 UGUI `Text` + Windows 系统微软雅黑动态字体，确保中文零乱码 |

### 1.2 明确排除（Out of Scope）

- 本阶段不编译 Android / iOS / WebGL 原生库（仅保留 xLua 源码构建说明与目录结构，便于后续跨平台扩展）；
- 不引入 BestHTTP、DOTween 等商业/付费第三方 Unity 插件（保持仓库开源纯净、零版权隐患）；
- 不做服务端协议变更与新增游戏玩法，严格对齐现有 `protobuf/client/*.proto` 与 10 容器服务端线协议。

---

## 2. 技术选型与三端架构对照表

| 架构模块 | 参考蓝本（`jingziqi` C#） | 现有前端（`client_vue/` Vue 3） | 本次实现（`client_unity_xlua/` Unity + xLua） | 说明与取舍 |
| --- | --- | --- | --- | --- |
| **引擎与渲染** | Unity 2022 Built-in + UGUI | Vue 3 + Vite 6 + CSS | **Unity 2022.3.62f3c1 Built-in + UGUI** | 参考 `jingziqi` 的 `Packages/manifest.json`，轻量无 URP 负担 |
| **脚本语言** | 纯 C# | TypeScript 5 | **C# 底座 + xLua (Lua 5.3)** | Lua 5.3 原生 64 位整数完美承载 `playerId`/`roomId`/`beans`/`serverTime`/`replayId`，规避 LuaJIT 52-bit 精度问题 |
| **Protobuf 方案** | `Google.Protobuf.dll` (C#) | `protobufjs` 静态 JS/TS | **`starwing/lua-protobuf` (`pb.c` 编入 `xlua.dll`) + `game_proto.pb.bytes` + `ProtoDefs.lua`** | 零反射解析开销，运行时直接 `pb.load(bytes)` + `pb.encode/decode` |
| **HTTP 寻址** | `HttpManager` (`UnityWebRequest`) | `portalApi.ts` (`fetch /game`) | **C# `HttpManager` (`UnityWebRequest` GET `{portal}/game`)** | 回调 JSON 字符串给 Lua 解析 `ip`/`port`（支持留空默认 `http://127.0.0.1:20000`） |
| **长连接传输** | `BestHTTP.WebSocket` | 浏览器原生 `WebSocket` | **C# `WebSocketManager` (.NET `System.Net.WebSockets.ClientWebSocket`)** | 零第三方插件，后台异步收包投递至 `ConcurrentQueue`，在 `Update()` 主线程安全派发给 Lua |
| **传输加密** | 无 | `node-forge` (`CryptClientCodec`) | **C# `CryptClientCodec` (.NET `RSA` + `Aes` + `varint32`)** | 与服务端 `CryptSession` 字节级对齐（见第 6.1 节） |
| **配置表管线** | 无 | Luban `typescript-json`（本次补齐代码接入） | **Luban `lua-lua` + `-d lua`（纯 Lua 表）** | 启动直接 `require` 加载，零运行时 JSON 解析开销 |
| **UI 管理体系** | C# `UIManager` / `ToastManager` / `WaitingUI` + `Resources/*.prefab` | Pinia `gameStore` + Vue 组件 | **C# `ResourceLoader` + Lua `UIManager` / `ToastManager` / `WaitingManager` / `GameStore` + `Resources/*.prefab`** | 延续 `jingziqi` 的 Prefab + `Cover/...` 约定，同时将全部 UI 与业务状态收敛至 Lua 层 |
| **中文字体** | 默认字体 / TMP | 浏览器系统字体（微软雅黑/苹方） | **UGUI `Text` + `Font.CreateDynamicFontFromOSFont("Microsoft YaHei", ...)`** | 覆盖全部汉字与玩家自由聊天输入，无需烘焙超大 TMP 图集、仓库零字体大文件 |

---

## 3. 工程目录拓扑规划

### 3.1 `client_unity_xlua/` 目录结构

```text
client_unity_xlua/
├── Assets/
│   ├── Editor/
│   │   ├── Build/
│   │   │   ├── LuaBuildProcessor.cs        # IPreprocessBuildWithReport：打包自动同步 Assets/LuaScripts & pb.bytes 到 StreamingAssets
│   │   │   └── WindowsBuildTool.cs         # CLI/菜单一键构建 Windows x64 Standalone 包
│   │   ├── UI/
│   │   │   └── UIPrefabBuilder.cs          # 一键生成 Boot.unity 与全部 Assets/Resources/*.prefab（CLI 批处理可调用）
│   │   └── XLuaGenConfig.cs                # xLua [LuaCallCSharp] / [CSharpCallLua] / [BlackList] 静态配置
│   ├── LuaScripts/                         # Editor 直读 .lua；打包自动同步到 StreamingAssets/LuaScripts/
│   │   ├── main.lua                        # 最外层启动类 GameApp（Start / Update / Shutdown）
│   │   ├── Constant/                       # 常量与枚举总包（零魔法字符串硬编码）
│   │   │   ├── EventConst.lua              # 全量内部领域事件名称常量（统一 XxxEvent）
│   │   │   ├── UIOrderConst.lua            # 层级常量：Main=100, Modal=1000, Toast=10000, Waiting=20000
│   │   │   ├── UIWindowConst.lua           # 全部 UI 窗口 / Prefab 名称常量
│   │   │   ├── ScreenConst.lua             # 顶层页面路由枚举（Login / Lobby / Room）
│   │   │   └── ToastKindConst.lua          # Toast 提示样式枚举（Info / Ok / Error）
│   │   ├── Core/                           # 公共框架底座
│   │   │   ├── Class.lua                   # 轻量 OOP 类工厂
│   │   │   ├── EventBus.lua                # 轻量观察者事件总线（模块间解耦通知）
│   │   │   ├── FormatUtil.lua              # 无状态格式化工具类（价格/积分/终局原因/棋谱步骤/Trim）
│   │   │   ├── BaseUI.lua                  # 基于 UIReferenceCollector 按语义 Key 取控件，AddClickListener / AddEventListener
│   │   │   ├── UIManager.lua               # ShowWindow / HideWindow / HideAllWindow / sortingOrder 管理
│   │   │   ├── ToastManager.lua            # 堆叠式 Toast（info / ok / error 三色样式 + 自动销毁）
│   │   │   └── WaitingManager.lua          # 登录/重连遮罩
│   │   ├── Net/                            # 纯网络与协议编解码层
│   │   │   ├── NetClient.lua               # WS 连接管理 + 10s 心跳 + 按 msgId 路由分发给各业务模块
│   │   │   ├── ProtoCodec.lua              # lua-protobuf 封装（加载 pb、encode/decode ClientMsg 与业务包）
│   │   │   └── ErrorText.lua               # ErrorCode -> 中文提示（接入 Luban chatMaxContentLen）
│   │   ├── Proto/                          # 仅存放导出脚本自动生成的协议产物
│   │   │   ├── game_proto.pb.bytes         # protoc --descriptor_set_out 导出的二进制描述集
│   │   │   └── ProtoDefs.lua               # 脚本自动生成的 MsgId / ErrorCode / Enum 常量表
│   │   ├── Config/
│   │   │   ├── Gen/                        # Luban 自动生成：schema.lua
│   │   │   ├── Data/                       # Luban 自动生成：tbglobalconfig.lua / tbrankconfig.lua / tbshopconfig.lua
│   │   │   └── ConfigManager.lua           # 封装 TbGlobalConfig / TbRankConfig / TbShopConfig 只读查询接口
│   │   └── Modules/                        # 对标服务端 server/game/src/modules/：一个模块一个文件夹 + api/model/ctrl/ui 子包
│   │       ├── ModuleRegistry.lua          # 模块统一初始化与 Tick 驱动（对标 modules/mod.rs）
│   │       ├── Clock/{model,ctrl}/         # 分布式逻辑时钟
│   │       ├── Player/{model,ctrl}/        # 玩家档案与资产
│   │       ├── Login/{api,model,ctrl,ui}/  # 登录与跨服会话
│   │       ├── Lobby/{api,model,ctrl,ui}/  # 大厅与快速匹配
│   │       ├── Chat/{api,model,ctrl}/      # 房间聊天
│   │       ├── Gomoku/{api,model,ctrl,ui}/ # 五子棋对弈、求和与终局结算
│   │       ├── Shop/{api,model,ctrl,ui}/   # 上海逻辑日限购商城
│   │       ├── Rank/{api,model,ctrl,ui}/   # 双维度排行榜
│   │       └── Replay/{api,model,ctrl,ui}/ # 72 逻辑小时棋谱回放
│   ├── Plugins/
│   │   └── x86_64/
│   │       └── xlua.dll                    # 本机 VS2019 + CMake 编译的 xLua (Lua 5.3) + lua-protobuf (luaopen_pb)
│   ├── Resources/                          # 由 UIPrefabBuilder 自动生成，在 Unity Editor 中可直接打开微调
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
│   │   └── Boot.unity                      # 唯一启动场景（Camera + EventSystem + Main 根节点，对齐 jingziqi）
│   ├── Scripts/                            # 精简稳定的 C# 底座
│   │   ├── Main.cs                         # 启动入口：初始化 FontManager / ResourceLoader / Http / WS / LuaManager
│   │   ├── Core/
│   │   │   ├── Singleton.cs                # 纯 C# 单例基类（对齐 jingziqi）
│   │   │   ├── MonoSingleton.cs            # Mono 单例基类（对齐 jingziqi）
│   │   │   ├── ResourceLoader.cs           # Resources 同步/异步加载与实例化（对齐 jingziqi）
│   │   │   ├── FontManager.cs              # 微软雅黑动态字体统一供应（支持 Editor 与 Standalone）
│   │   │   └── UIRuntimeHelper.cs          # 供 Lua 调用的高效辅助（时间格式化 Asia/Shanghai、棋盘绘制纹理生成、ScrollRect 置底等）
│   │   ├── Lua/
│   │   │   ├── LuaManager.cs               # LuaEnv 生命周期、AddBuildin("pb")、CustomLoader、Update/Tick/Dispose
│   │   │   └── LuaPbBridge.cs              # P/Invoke 声明 [DllImport("xlua")] luaopen_pb，注册至 XLua.LuaDLL
│   │   └── Network/
│   │       ├── CryptClientCodec.cs         # RSA-1024 SPKI DER + RSAES-PKCS1-V1_5 + AES-128-ECB/PKCS7 + varint32
│   │       ├── HttpManager.cs              # UnityWebRequest GET Portal /game，返回 JSON 给 Lua
│   │       └── WebSocketManager.cs         # ClientWebSocket 异步收发 + 加密握手状态机 + 主线程队列派发
│   └── XLua/                               # Tencent/xLua 官方 C# 运行时与 Editor 工具（含 Gen/ 目录）
├── NativeBuild/                            # 保留 xLua + lua-protobuf 原生库可复现构建脚本与说明（不进 Unity 编译）
│   ├── build_xlua_pb_win64.bat             # 拉取/整合 xLua + pb.c 并调用 VS2019 + CMake 编译输出至 Assets/Plugins/x86_64/xlua.dll
│   └── README.md                           # 说明依赖版本与后续扩展 Android/iOS 的步骤
├── Packages/
│   └── manifest.json                       # 对齐 Unity 2022.3.62f3c1 Built-in + com.unity.ugui
└── ProjectSettings/                        # Unity 2022.3.62f3c1 工程配置（1280×720 窗口化支持、RunInBackground=true 等）
```

### 3.2 跨仓库同步改动清单

| 文件 / 目录 | 变更说明 |
| --- | --- |
| `protobuf/导出协议.bat` | 保留原 Vue `pbjs`/`pbts` 导出；新增 `protoc` 导出 `client_unity_xlua/Assets/LuaScripts/Proto/game_proto.pb.bytes` 及自动生成 `ProtoDefs.lua` |
| `protobuf/gen_lua_proto_defs.mjs`（或 `.ps1`） | 辅助解析 `protobuf/client/*.proto`（或 protoc 导出的 FileDescriptorSet）生成无硬编码、带注释的 `ProtoDefs.lua` |
| `excel/导出配置.bat` | 新增 `3/3` 步骤：调用 Luban 4.11 `-t client -c lua-lua -d lua` 导出至 `client_unity_xlua/Assets/LuaScripts/Config/Gen`（同步支持本机 .NET 8 与 Docker 自动降级） |
| `client_vue/src/config/configStore.ts`（及 `.vue` / `gameStore.ts`） | 正式接入 Luban 已导出的 `schema.ts` + `json/*.json`，替换 Vue 客户端中的全部硬编码业务常量 |
| `.gitignore` | 新增 Unity 标准忽略规则（`client_unity_xlua/Library/`、`Temp/`、`Logs/`、`Obj/`、`Build/`、`UserSettings/`、`*.csproj`、`*.sln`、`NativeBuild/src/` 等；**保留** `Assets/Plugins/x86_64/xlua.dll` 便于 clone 即开即跑） |

---

## 4. xLua + `starwing/lua-protobuf` 原生编译与集成方案

### 4.1 为什么选择 Lua 5.3 而非 LuaJIT

- `protobuf/client/*.proto` 中大量核心字段为 `int64`：`playerId`、`beans`、`roomId`、`serverTime`、`clientTime`、`replayId`、`endedAt`、`expiresAt`、`msgUid`、`timestamp`。
- **Lua 5.3 原生支持 64 位带符号整数**，`starwing/lua-protobuf` 在 Lua 5.3 下可直接无缝编码/解码全部 `int64` 字段，彻底避免 LuaJIT `double` 仅 53 位有效精度带来的 ID/时间戳截断或 `ffi` 兼容问题。

### 4.2 原生库编译集成流程（Windows x64）

1. 在 `client_unity_xlua/NativeBuild/` 准备一键脚本 `build_xlua_pb_win64.bat`：
   - 拉取官方 `Tencent/xLua`（固定稳定 commit/tag）与 `starwing/lua-protobuf`（提取单文件 `pb.c`、`pb.h`）；
   - 将 `pb.c`、`pb.h` 放入 xLua `build/` 的第三方扩展目录，并在 `build/CMakeLists.txt` 的 `THIRDPART_SRC` 中加入 `pb.c`（以及在 `i64lib`/导出符号表中确保 `luaopen_pb` 以 `LUA_API` / `__declspec(dllexport)` 导出）；
   - 通过本机 CMake + Visual Studio 2019 (`-G "Visual Studio 16 2019" -A x64`) 编译 `Release` 版本（默认即 Lua 5.3）；
   - 将生成的 `xlua.dll` 拷贝至 `client_unity_xlua/Assets/Plugins/x86_64/xlua.dll`，同时将官方 `Tencent/xLua/Assets/XLua` 完整导入 `client_unity_xlua/Assets/XLua`。
2. C# 侧注册 `luaopen_pb`（`Assets/Scripts/Lua/LuaPbBridge.cs`）：
   ```csharp
   namespace XLua.LuaDLL
   {
       public partial class Lua
       {
           [DllImport(LUADLL, CallingConvention = CallingConvention.Cdecl)]
           public static extern int luaopen_pb(System.IntPtr L);

           [MonoPInvokeCallback(typeof(lua_CSFunction))]
           public static int LoadLuaProtobuf(System.IntPtr L)
           {
               return luaopen_pb(L);
           }
       }
   }
   ```
3. `LuaManager` 初始化时执行：
   ```csharp
   luaEnv.AddBuildin("pb", XLua.LuaDLL.Lua.LoadLuaProtobuf);
   ```
   此后 Lua 层直接 `local pb = require("pb")` 即可零障碍使用。

### 4.3 Lua 文件加载与打包同步机制

- **开发期（Unity Editor）**：`LuaManager` 注册 `CustomLoader`，将 `require("Store.GameStore")` 映射到 `Assets/LuaScripts/Store/GameStore.lua` 直接读取 UTF-8 字节（无需 `.txt` 后缀，完全兼容 VSCode / EmmyLua / LuaLS 插件，改完脚本直接重进 Play 即生效）。
- **二进制资源（`.pb.bytes`）**：提供 `LuaManager.ReadBinaryFile("Proto/game_proto.pb.bytes")`，Editor 从 `Assets/LuaScripts/Proto/game_proto.pb.bytes` 读取，Standalone 从 `Application.streamingAssetsPath + "/LuaScripts/Proto/game_proto.pb.bytes"` 读取。
- **Windows Standalone 打包钩子（`LuaBuildProcessor.cs`）**：实现 `IPreprocessBuildWithReport`（打包前清空并镜像拷贝 `Assets/LuaScripts/` -> `Assets/StreamingAssets/LuaScripts/`）与 `IPostprocessBuildWithReport`（按需清理临时副本或保留），确保打出来的 Windows `.exe` 100% 带齐所有 `.lua` 脚本、Luban Lua 配置表与 `game_proto.pb.bytes`。

### 4.4 xLua GenCode 配置（`XLuaGenConfig.cs`）

- `[LuaCallCSharp]`：UGUI 常用类型（`GameObject`、`Transform`、`RectTransform`、`Canvas`、`Graphic`、`Image`、`RawImage`、`Text`、`Button`、`InputField`、`ScrollRect`、`LayoutRebuilder`、`Color`、`Vector2`、`Vector3`、`Texture2D`、`Sprite`）及 C# 底座类（`ResourceLoader`、`HttpManager`、`WebSocketManager`、`LuaManager`、`FontManager`、`UIRuntimeHelper`）。
- `[CSharpCallLua]`：回调委托（`Action`、`Action<string>`、`Action<bool>`、`Action<int, byte[]>`、`Action<string, string>`、`UnityAction`、`UnityAction<string>`、`UnityAction<Vector2>` 等），确保 IL2CPP/Mono 下无委托生成缺失异常。

---

## 5. Protobuf 协议与 Luban 配置表双端管线设计

### 5.1 Protobuf 导出（`protobuf/导出协议.bat`）

在保留原有 Vue `pbjs`/`pbts` 导出的基础上，追加 Unity Lua 协议导出步骤：

1. **生成二进制描述集 `game_proto.pb.bytes`**：
   ```bat
   protoc --proto_path="%PROTO_CLIENT_DIR%" ^
          --include_imports ^
          --descriptor_set_out="%UNITY_PROTO_OUT%\game_proto.pb.bytes" ^
          %PROTO_FILES%
   ```
2. **自动生成 `ProtoDefs.lua`**（由 `protobuf/gen_lua_proto_defs.mjs` 基于 `node` 解析 `protobuf/client/*.proto` 或直接读取已生成的描述符生成）：
   - 导出全部枚举表：`ProtoDefs.MsgId`、`ProtoDefs.ErrorCode`、`ProtoDefs.LoginType`、`ProtoDefs.LogoutReason`、`ProtoDefs.GomokuPieceColor`、`ProtoDefs.GomokuGameOverReason`、`ProtoDefs.GomokuReplayActionKind`、`ProtoDefs.ChatChannel`、`ProtoDefs.RankType`；
   - 导出枚举名与数值双向查表工具（避免 `lua-protobuf` 默认枚举解码字符串与数字混用导致的坑——我们在 `ProtoCodec.lua` 初始化时明确设置 `pb.option("enum_as_value")` 与 `pb.option("use_default_values")`，使解码行为与 `protobufjs` 100% 一致：枚举始终返回整数、未赋值标量字段返回协议默认值！）。

> [!IMPORTANT]
> **`lua-protobuf` 关键配置防坑**：
> 1. `pb.option("enum_as_value")`：保证所有 enum 字段（如 `resp.code`、`currentTurn`、`color`、`rankType`）解码为整数，可直接与 `ProtoDefs.ErrorCode.ErrOk`、`ProtoDefs.GomokuPieceColor.GomokuPieceBlack` 比较。
> 2. `pb.option("use_default_values")`：保证 proto3 缺省值（如 `code = 0`、`beans = 0`、`online = false`、`x = 0`、`y = 0`）解码后不为 `nil`，避免 Lua 算术/比较报 `attempt to compare nil`。
> 3. **空 `repeated` 数组保护**：`lua-protobuf` 对空 `repeated` 字段可能返回 `nil`，业务层统一 `list or {}` 兜底。

### 5.2 Luban 配置表导出（`excel/导出配置.bat`）

基于项目内置 Luban 4.11 的 `Templates/lua-lua/schema.sbn`，在 `excel/导出配置.bat` 新增第 `3/3` 步（本机 .NET 8 与 Docker 自动降级双分支均同步新增）：

```bat
dotnet "%LUBAN_DLL%" ^
    -t client ^
    -c lua-lua ^
    -d lua ^
    --conf "%LUBAN_CONF%" ^
    -x outputDataDir="%UNITY_DATA_OUT%" ^
    -x outputCodeDir="%UNITY_CODE_OUT%"
```

- `UNITY_CODE_OUT` 与 `UNITY_DATA_OUT` 均输出至 `client_unity_xlua\Assets\LuaScripts\Config\Gen`：
  - `schema.lua`（元信息：`enums`、`beans`、`tables`）
  - `tbglobalconfig.lua`（`mode = 'one'`，单行竖表）
  - `tbrankconfig.lua`（`mode = 'map'`，主键 `rankId`）
  - `tbshopconfig.lua`（`mode = 'map'`，主键 `shopId`）
- Lua 侧 `ConfigManager.lua` 启动时加载 `Config.Gen.schema`，根据 `mode` 自动封装统一访问接口：
  - `ConfigManager.Global()` -> 返回 `TbGlobalConfig` 单例表
  - `ConfigManager.GetRank(rankId)` / `ConfigManager.GetRankList()`
  - `ConfigManager.GetShop(shopId)` / `ConfigManager.GetShopList()`（按 `sortOrder` 升序）

### 5.3 双端配置表接入清单（消除全部硬编码）

本次同时补齐 **Unity Lua 端** 与 **Vue TS 端** 对 3 张客户端配置表的正式读取：

| 配置表 | 字段 | 当前 Vue 硬编码位置 | 接入后双端统一用法 |
| --- | --- | --- | --- |
| `TbGlobalConfig` | `defaultSectorId` / `defaultSectorName` | `LoginView.vue`（"进入 1 服棋亭"）、`LobbyView.vue`（"1服"）、`gameStore.ts`（`?? 1`） | 按钮/区服徽章动态拼接 `defaultSectorName`，缺省区服 ID 取 `defaultSectorId` |
| `TbGlobalConfig` | `matchEntryFee` | `LobbyView.vue`（"入场 50 豆"） | 动态读取 `matchEntryFee` |
| `TbGlobalConfig` | `scoreWinDelta` / `scoreLoseDelta` | `LobbyView.vue`（"胜 +10 / 负 -10 积分"） | 动态拼接 `+scoreWinDelta` / `scoreLoseDelta` |
| `TbGlobalConfig` | `boardSize` | `gameStore.ts`（`15` / `225`）、`ReplayModal.vue`（`15`）、`LobbyView.vue`（"15×15"） | 棋盘默认边长、数组大小 `boardSize * boardSize`、文案均读 `boardSize` |
| `TbGlobalConfig` | `replayRetentionHours` | `LobbyView.vue` / `ReplayModal.vue`（"72 小时"、"近 72 逻辑小时"） | 动态读取 `replayRetentionHours` |
| `TbGlobalConfig` | `chatHistoryLimit` / `chatMaxContentLen` | `GomokuBoardView.vue`（"近 50 条"、`maxlength="200"`）、`gameStore.ts`（`slice(-49)`） | 展示上限、保留条数裁剪 `chatHistoryLimit`、输入框字数限制 `chatMaxContentLen` |
| `TbGlobalConfig` | `initScore` | `gameStore.ts`（`?? 1000`） | 缺省积分统一取 `initScore` |
| `TbRankConfig` | `rankId` / `name` / `defaultLimit` / `desc` | `RankModal.vue`（硬编码 Tab 名称）、`gameStore.ts`（`topN: 50`） | 排行榜 Tab 名称/副标题说明/请求 `topN` 均从 `TbRankConfig` 读取 |
| `TbShopConfig` | `shopId` / `name` / `beans` / `priceFen` / `dailyLimit` / `iconKey` / `sortOrder` | `LobbyView.vue`（"每日免费领 200 豆"）、`ShopModal.vue` | 大厅商城卡片副标题从免费商品配置自动读取豆数；货架渲染在服务端下发基础上以 `TbShopConfig` 的 `iconKey` / `sortOrder` 兜底排序与展示 |

---

## 6. C# 底座与 Lua 业务层分层设计

### 6.1 C# 底座核心模块与加密线协议对齐

1. **`CryptClientCodec.cs`**（与 `client_vue/src/net/cryptClientCodec.ts` 及服务端 `CryptSession` 字节级对齐）：
   - **密钥生成与公钥导出**：`RSA.Create(1024)`，由于 Unity 2022 .NET Standard 2.1 中需确保稳定导出 **X.509 SubjectPublicKeyInfo (SPKI) DER**，使用 `ExportSubjectPublicKeyInfo()`（若目标 profile 缺失该方法则用极简纯 C# ASN.1 DER 编码器包装 `RSAParameters.Modulus` + `Exponent`，50 行以内零外部依赖），前置 `varint32` 长度头作为握手首包发送。
   - **密钥协商**：收到服务端首个 `varint32` 帧后，使用 `rsa.Decrypt(frameBody, RSAEncryptionPadding.Pkcs1)` 解密得到 16 字节原始 AES-128 密钥。
   - **全帧加解密**：握手完成后，收发每帧采用 `Aes`（`CipherMode.ECB`、`PaddingMode.PKCS7`、KeySize=128，注：16 字节块下 PKCS7 与 Java/forge PKCS5 字节级完全等价）+ `varint32` 长度前缀；内部维护粘包/半包 `MemoryStream` 缓冲，支持任意分片合并拆包。
2. **`WebSocketManager.cs`**：
   - 基于 `System.Net.WebSockets.ClientWebSocket`，独立 `CancellationTokenSource` + `Task.Run` 异步连接与循环 `ReceiveAsync`（处理 `EndOfMessage` 多分片二进制消息）。
   - 握手完成触发 `onConnected()`，后续解密得到的 `ClientMsg` 原始二进制包投入 `ConcurrentQueue<byte[]>`，在 `MonoBehaviour.Update()` 中逐帧回调 Lua（保证 100% 在 Unity 主线程操作 Lua 与 UGUI）。
   - 对 Lua 暴露极简 API：`Connect(wsUrl, onHandshakeOk, onMessageBytes, onClosed)`、`SendBytes(rawClientMsgBytes)`、`Disconnect()`、`IsReady()`。
   - **关键细节**：`OnApplicationQuit()` / `OnDestroy()` 必须主动取消并释放 `ClientWebSocket`，防止 Unity Editor 退出 Play 模式时后台线程残留挂起。
3. **`HttpManager.cs`**：
   - 封装 `Get(url, onSuccessJson, onError)`，使用 `UnityWebRequest.Get(url)` 并设置 `Cache-Control: no-store` 与 8 秒超时，支持本地 `http://127.0.0.1:20000`（在 `ProjectSettings` 开启 `insecureHttpOption = AlwaysAllowed`，避免 Unity 2022 拦截本地 HTTP 请求！）。
4. **`ResourceLoader.cs` & `FontManager.cs` & `UIRuntimeHelper.cs`**：
   - `ResourceLoader` 对齐 `jingziqi`：`LoadAndInstantiate(path)` / `LoadAndInstantiateAsync(path, cb)`。
   - `FontManager`：全局缓存 `Font.CreateDynamicFontFromOSFont(new[] { "Microsoft YaHei", "SimHei", "Arial" }, 16)`，并在 Editor 生成 Prefab 与运行期实例化时统一兜底赋值，保证所有中文/符号/玩家聊天输入零方块乱码。
   - `UIRuntimeHelper`：
     - `FormatShanghaiTime(epochMs, fmt)`：基于 UTC+8 偏移将毫秒时间戳格式化为 `YYYY/MM/DD HH:mm:ss` 或 `MM/DD HH:mm`（不依赖系统本地时区）；
     - `CreateGobanTexture(boardSize, texSize)`：运行期或生成期程序化生成高清木纹棋盘网格 + 5 星位 `Texture2D`（抗锯齿清晰线条，避免在 Canvas 下堆叠 30 个 Line Image 导致渲染批次暴涨）；
     - `CreateCircleSprite(size, fillColor, borderColor, borderWidth)`：程序化生成高清抗锯齿圆形棋子与最新落子红点 Sprite（零外部切图依赖）。

### 6.2 Lua 业务层设计

```mermaid
flowchart TB
    MainCS["C# Main.cs"] --> LuaMgr["C# LuaManager<br/>(xLua Lua 5.3 + luaopen_pb)"]
    LuaMgr --> MainLua["Lua main.lua"]

    MainLua --> CfgMgr["ConfigManager.lua<br/>(Luban Lua 配置表)"]
    MainLua --> Proto["ProtoCodec.lua<br/>(lua-protobuf + ProtoDefs)"]
    MainLua --> UIMgr["UIManager / Toast / Waiting<br/>(驱动 Resources/*.prefab)"]
    MainLua --> Store["GameStore.lua<br/>(状态 + 10s心跳 + 逻辑时钟)"]

    Store <--> Proto
    Store <--> HttpCS["C# HttpManager<br/>(GET /game)"]
    Store <--> WsCS["C# WebSocketManager<br/>(+ CryptClientCodec)"]
    Store -- EventBus 通知 --> UIViews["Lua UI Views<br/>(Login / Lobby / Room / Modals)"]
    UIViews -- 用户操作 --> Store
    UIViews --> UIMgr
    UIMgr --> ResCS["C# ResourceLoader"]
```

- **`GameStore.lua`**（1:1 对齐 `client_vue/src/stores/gameStore.ts`）：
  - 维护全部状态：`screen`（`login`/`lobby`/`room`）、`loading`、`player`、`serverTimeOffset`、`matching`/`queueSize`、`roomId`/`boardSize`/`board`/`seats`/`currentTurn`/`lastMove`/`totalSteps`/`roomFinished`/`pendingDrawOfferBy`/`incomingDrawFrom`/`roomChats`/`gameOver`、`shopDay`/`shopItems`、`rankType`/`rankEntries`/`myRank`/`myRankScore`、`replayList`/`currentReplaySummary`/`currentReplayActions`。
  - 通过 `LuaManager` 的每帧 `Update(dt)` 驱动：
    - 10 秒周期发送 `HeartBeatReq { clientTime = nowMs }`；
    - 1 秒周期刷新逻辑时钟显示（`Asia/Shanghai`）；
    - 棋谱回放自动播放 0.6 秒步进定时器（替代 Vue 的 `setInterval`）。
  - 完整处理全部 17 个下行 Resp / Push 消息分支（见第 8 节核对矩阵）。
- **Portal 地址默认值优化**：Vue 在 Vite 下留空走 `/game` 代理，Unity 桌面端无 Vite 代理，因此在 `LoginUI` 中默认 Portal 地址留空时自动回退为 `http://127.0.0.1:20000`（输入框 placeholder 明确提示，也允许用户手动填写任意地址，并用 `PlayerPrefs` 记忆上次输入的账号名与 Portal 地址，方便多开测试）。

---

## 7. 参考 `jingziqi` 的场景、Prefab 规范与视觉还原方案

### 7.1 场景与 Prefab 架构规范

严格沿用 `jingziqi` 的轻量清晰约定：
- **唯一场景**：`Assets/Scenes/Boot.unity`，包含 `Main Camera`（背景色 `#0f172a`）、`EventSystem`、`Main` 根节点（挂载 `Main.cs`）。
- **独立 Canvas Prefab**：每个界面为 `Assets/Resources/<Name>.prefab`，根节点自带 `Canvas`（`ScreenSpaceOverlay`）+ `CanvasScaler`（`ScaleWithScreenSize`，`1280×720`，`Match = 0.5`）+ `GraphicRaycaster`，子节点统一包含全屏 `Cover` 容器，Lua 通过 `self:Find("Cover/...")` 绑定控件。
- **层级常量（`UIOrderConst.lua`）**：
  - 主界面（`LoginUI` / `LobbyUI` / `GomokuRoomUI`）：`100 ~ 999` 递增
  - 业务弹窗（`ShopModalUI` / `RankModalUI` / `ReplayModalUI` / `DrawOfferModalUI` / `GameOverModalUI`）：`1000 ~ 9999`
  - `ToastUI`：`10000+`（对齐 `jingziqi`）
  - `WaitingUI`：`20000`（对齐 `jingziqi`）

### 7.2 全部 10 个 Prefab 清单

| Prefab 路径 | 类型 | 对应 Vue 组件 | 核心控件与交互 |
| --- | --- | --- | --- |
| `Resources/LoginUI.prefab` | 主界面 | `LoginView.vue` | 品牌徽章、标题「清风棋亭 · 经典五子棋」、账号输入框（默认随机 `棋客_XXXX`）、Portal 输入框、进入区服按钮（支持回车提交） |
| `Resources/LobbyUI.prefab` | 主界面 | `LobbyView.vue` | 顶部栏（Logo、区服徽章、逻辑时钟、昵称/欢乐豆/竞技积分/战绩、退出按钮）、中央快速匹配卡片（开始匹配 / 排队中状态+人数+取消退豆）、底部 3 张功能卡（棋亭商城 / 双维度排行榜 / 棋谱回放） |
| `Resources/GomokuRoomUI.prefab` | 主界面 | `GomokuBoardView.vue` | 顶部栏（房间号、回合徽章、总手数、求和/认输/返回大厅）、左侧双方座位卡（执子颜色/积分/在线离线状态/当前执手高亮）+ 15×15 棋盘（底图纹理 + 225 隐形点击格 + 黑白棋子 + 最新落子红点）、右侧近 50 条房聊面板（ScrollRect 自动滚底 + 输入框 + 发送按钮） |
| `Resources/DrawOfferModalUI.prefab` | 弹窗 | `GomokuBoardView.vue` 内置求和框 | 对手昵称提示 + 「同意和棋」/「拒绝继续」 |
| `Resources/GameOverModalUI.prefab` | 弹窗 | `GomokuBoardView.vue` 内置结算框 | 胜负/和棋标题、结束原因、双方结算明细表（棋手/执子/积分变动/当前积分/当前豆子）+ 「返回大厅」 |
| `Resources/ShopModalUI.prefab` | 弹窗 | `ShopModal.vue` | 逻辑日期标题 + 商品网格卡片（名称/豆数/价格/今日已购与上限/领取或模拟购买按钮）+ 关闭按钮 |
| `Resources/RankModalUI.prefab` | 弹窗 | `RankModal.vue` | 积分榜/豆子榜切换 Tab（读取 `TbRankConfig`）+ 自身排名与数值条 + 前 N 名滚动列表 |
| `Resources/ReplayModalUI.prefab` | 弹窗 | `ReplayModal.vue` | 左侧 72h 终局棋谱滚动列表 + 右侧回放棋盘（15×15）、当前步文案与 5 个控制按钮（起点 / 上一步 / 自动播放-暂停 / 下一步 / 终局） |
| `Resources/ToastUI.prefab` | 全局提示 | `App.vue` `.toast` | 顶部居中圆角胶囊提示条（`info`/`ok`/`error` 三色配色，3.6 秒自动渐隐销毁） |
| `Resources/WaitingUI.prefab` | 全局遮罩 | `store.loading` | 半透明防穿透遮罩 + 居中状态文字（如「正在握手并进入 1 服...」） |

### 7.3 「清风棋亭」色彩规范（1:1 提取自 `client_vue/src/style.css`）

| 语义元素 | Hex 色值 | 用途 |
| --- | --- | --- |
| 主背景深石板蓝 | `#0F172A` / `#1F2937` | 场景相机与页面底色 |
| 卡片 / 弹窗底面 | `#1E293B`（92%~95% 不透明） | 登录卡、大厅卡、座位卡、弹窗容器 |
| 金琥珀主强调色 | `#F59E0B` / `#FBBF24` | Logo、主按钮、欢乐豆数值、当前执手边框 |
| 玉青辅助强调色 | `#34D399` | 竞技积分数值、在线状态、成功 Toast |
| 危险 / 离线 / 红点 | `#DC2626` / `#EF4444` / `#F87171` | 认输/取消按钮、离线状态、最新落子标记、错误 Toast |
| 正文 / 次要文本 | `#F1F5F9` / `#CBD5E1` / `#94A3B8` | 标题、正文、说明文字 |
| 五子棋木纹棋盘 | 盘面 `#E5B974`、网格 `#5B3B14`、星位 `#4B2F0E` | 15×15 标准棋盘（星位 `(3,3)(11,3)(7,7)(3,11)(11,11)`） |
| 黑白棋子 | 黑子 `#18181B`（描边 `#000000`）、白子 `#F8FAFC`（描边 `#94A3B8`） | 棋盘落子与座位执子标识 |

### 7.4 `UIPrefabBuilder.cs` 自动生成机制

- 提供 Unity 菜单项 `Tools/SimpleRustActor/Rebuild Boot Scene & All UI Prefabs` 及静态方法 `UIPrefabBuilder.BuildAllFromCLI()`（支持 `Unity.exe -batchmode -executeMethod` 无头调用）；
- 每次生成均产生标准 Unity `.prefab` 与 `Boot.unity` 资产，开发者在 Unity Editor 打开即可直观预览、拖拽微调任何布局，且不依赖运行期硬编码拼装。

---

## 8. 全链路业务功能复刻核对矩阵

| 业务链路 | 上行协议 | 下行响应 / 推送 | 关键体验与边界校验 |
| --- | --- | --- | --- |
| **登录与跨服占位** | HTTP `GET /game` → WS RSA/AES 握手 → `AccountLoginReq` → `SectorListReq` → `PlayerLoginReq` | `AccountLoginResp` / `SectorListResp` / `PlayerLoginResp` / `PlayerLoginFinishPush` / `AccountFailPush` / `AccountLogoutPush` | 顶号互踢弹窗提示并返回登录页；若 `inRoom=true` 自动切入房间并恢复棋盘与房聊 |
| **心跳与逻辑时钟** | `HeartBeatReq`（10s 周期） | `HeartBeatResp` / `GameTimeSyncPush` / `PlayerDayChangedPush` | 实时校准 `serverTimeOffset`，大厅每秒刷新 `Asia/Shanghai` 逻辑时钟；跨天自动刷档案与提示 |
| **快速匹配与退豆** | `GomokuMatchStartReq` / `GomokuMatchCancelReq` | `GomokuMatchStartResp` / `GomokuMatchCancelResp` / `GomokuMatchSuccessPush` | 入队即时扣豆并显示队列人数；取消确认退豆；豆子不足提示去商城领豆 |
| **15×15 对弈与房聊** | `GomokuMoveReq` / `GomokuResignReq` / `GomokuDrawOfferReq` / `GomokuDrawRespondReq` / `ChatSendReq` | `GomokuRoomSnapshotPush` / `GomokuMoveResp` / `GomokuMovePush` / `GomokuDrawOfferPush` / `GomokuDrawResultPush` / `GomokuPlayerStatusPush` / `GomokuGameOverPush` / `ChatMessagePush` | 轮次控制、已有子防重复点击、最新落子红点、对手离线/重连提示、求和互斥、近 50 条房聊自动滚底、终局结算弹窗 |
| **棋亭商城** | `ShopListReq` / `ShopBuyReq` | `ShopListResp` / `ShopBuyResp` / `ShopShelfPush` | 上海逻辑日限购显示、免费领取与模拟购买、已领完置灰、到账 Toast 与豆子即时同步 |
| **双维度排行榜** | `RankListReq` | `RankListResp` | 积分榜（`1`）/ 豆子榜（`2`）即时切换、展示自身排名/数值与前 `defaultLimit` 名 |
| **72h 棋谱回放** | `GomokuReplayListReq` / `GomokuReplayPlayReq` | `GomokuReplayListResp` / `GomokuReplayPlayResp` | 左侧历史对局列表、右侧支持起点/上一步/0.6s 自动播放-暂停/下一步/终局，完整展示落子/认输/求和/拒绝/同意事件 |

---

## 9. 分阶段实施计划与自动化验收标准

审核通过后，按以下 6 个里程碑顺序推进：

1. **阶段一：原生库与基础工程初始化**
   - 搭建 `client_unity_xlua/` Unity 2022.3.62f3c1 工程骨架与 `.gitignore`；
   - 运行 `NativeBuild/build_xlua_pb_win64.bat` 编译集成 `luaopen_pb` 的 `Assets/Plugins/x86_64/xlua.dll`，接入官方 `Assets/XLua`。
2. **阶段二：协议与 Luban 双端导表管线**
   - 升级 `protobuf/导出协议.bat` 并执行，产出 Vue 协议与 Unity `game_proto.pb.bytes` + `ProtoDefs.lua`；
   - 升级 `excel/导出配置.bat` 并执行，产出服务端 Rust/JSON、Vue TS/JSON 与 Unity Lua 配置表；
   - 补齐 Vue 客户端（`client_vue/`）对 Luban 配置表的接入并执行 `npm run build` 验证。
3. **阶段三：C# 底座与加密长连接**
   - 实现 `Main`、`LuaManager`、`LuaPbBridge`、`ResourceLoader`、`FontManager`、`UIRuntimeHelper`、`CryptClientCodec`、`HttpManager`、`WebSocketManager`、`XLuaGenConfig`、`LuaBuildProcessor`、`WindowsBuildTool`。
4. **阶段四：Editor UI 生成器与 Prefab 构建**
   - 实现 `UIPrefabBuilder.cs`，通过 Unity CLI 自动生成 `Boot.unity` 与 10 个 `Resources/*.prefab`。
5. **阶段五：Lua 核心框架与全部业务界面**
   - 实现 `Core/*`、`Config/ConfigManager`、`Proto/*`、`Store/GameStore` 与全部 8 个业务 UI Lua 脚本。
6. **阶段六：全套自动化验收门禁**
   - **验收项 ①（导出脚本）**：`protobuf\导出协议.bat` 与 `excel\导出配置.bat` 均可一键零错执行并生成预期产物；
   - **验收项 ②（Unity CLI 编译与生成）**：`Unity.exe -batchmode -quit` 零 C# 编译报错，自动完成 `Boot.unity` + 全部 `Resources/*.prefab` 生成与 xLua GenCode 生成；
   - **验收项 ③（Windows x64 Standalone 打包与核心闭环自检）**：通过 Unity CLI 打出可运行的 Windows x64 `.exe` 包，并通过自动化测试/启动自检验证 `xlua.dll` 加载、`pb.load("game_proto.pb.bytes")` 编解码全量消息、`ConfigManager` 读取 Luban Lua 配置表与 `CryptClientCodec` RSA/AES 加解密闭环全部零报错通过；
   - **验收项 ④（Vue 客户端构建）**：`client_vue/` 下执行 `npm run build`（`vue-tsc --noEmit && vite build`）零报错通过。

---

> 请审阅以上架构设计共识。如有任何需要调整的模块、路径、交互或验收项请直接指出；确认无误后我将正式按上述方案开始编码实施。
