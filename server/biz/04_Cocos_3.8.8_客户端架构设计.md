# 04. SimpleRustActor Cocos Creator 3.8.8 + protobuf.js + Luban 客户端架构设计共识

> **文档状态**：已按共识编码实现并通过全部自动化验收门禁  
> **工程路径**：`E:\03_my_github\SimpleRustActor\client_cocos`  
> **参考蓝本**：  
> - 功能与视觉基线：`E:\03_my_github\SimpleRustActor\client_vue`（Vue 3「清风棋亭」经典五子棋客户端）  
> - 客户端工程分层与 Prefab 规范：`E:\03_my_github\SimpleRustActor\client_unity_xlua` 与 `server/biz/02_Unity_xLua_客户端架构设计.md`  
> - 服务端模块边界：`E:\03_my_github\SimpleRustActor\server\game\src\modules`  
> **核心目标**：基于 **Cocos Creator 3.8.8**（TypeScript + 2D UI）新建客户端工程，集成 **[protobufjs/protobuf.js](https://github.com/protobufjs/protobuf.js)** 静态 ESM 协议模块与 **Luban 4.11**（`typescript-json`）配置表管线，1:1 复刻「清风棋亭」经典五子棋的全部功能与视觉体验，并全面坚持 **Prefab 零业务脚本挂载** 与 **全链路 `async / await`（无回调）** 两大工程铁律。

---

## 1. 设计目标与范围边界

### 1.1 明确包含（In Scope）

| 维度 | 共识内容 |
| --- | --- |
| **引擎与运行边界** | **Cocos Creator 3.8.8**（本机路径 `C:\ProgramData\cocos\editors\Creator\3.8.8`），2D 横屏 16:9（设计分辨率 `1280×720` 自适应）；以 **Cocos Creator 3.8.8 Editor 预览可直接跑通全链路** 为核心目标（暂不做 CLI 打包构建产物验收） |
| **Protobuf 方案** | 通过 npm 集成 **`protobufjs` + `long` + `protobufjs-cli`**；扩展根目录 `protobuf/导出协议.bat` 新增 Cocos 导出步骤（`pbjs -t static-module -w es6 --keep-case` + `pbts`），并自动做 Cocos 3.8.8 ESM 导入兼容修补与 `Long` 64 位整数注册 |
| **Luban 配置表管线** | 扩展根目录 `excel/导出配置.bat` 新增 Cocos 导出步骤（兼容本机 .NET 8 / Docker 自动降级），采用 Luban 4.11 `-t client -c typescript-json -d json`：TS Schema 导出至 `assets/scripts/config/gen/schema.ts`，数据表导出至 `assets/resources/config/*.json`，启动期通过 `async / await` 包装的 `resources.loadDir` 统一加载并消除全部硬编码 |
| **加密传输层** | **纯 TypeScript 零外部依赖**实现 `CryptClientCodec.ts`（ES2020 `BigInt` 1024-bit RSA 密钥生成 + X.509 SPKI DER 导出 + RSAES-PKCS1-V1_5 解密 + AES-128-ECB/PKCS7 + `varint32` 分帧），并通过自动化单元测试与 `client_vue` 的 `node-forge` 做交叉加解密断言，确保与服务端 `CryptSession` 100% 字节级对齐 |
| **异步编码风格** | **全项目禁止写业务回调**，统一采用 **`async / await`**（Cocos 底层回调式资源 API、HTTP `fetch`、WebSocket 握手/连接与异步流均在底座一次封装为 `Promise`，所有 `api / ctrl / ui / core` 代码保持线性 `async / await` 风格） |
| **场景与 Prefab 规范** | 1:1 对标 `client_unity_xlua`：单一启动场景 `assets/scenes/Boot.scene` + 10 个独立 `assets/resources/prefabs/*.prefab`；**全部 10 个 Prefab 严格不挂载/不拖拽任何自定义业务脚本**（仅含 Cocos 内置 UI 组件 + 语义化路径 `Cover/...`），彻底规避脚本 UUID 变动导致的 Missing Script；配套离线确定性生成脚本 `client_cocos/tools/gen_ui_assets.mjs`，同步生成圆角切片精灵、棋子/棋盘精灵与标准 3.8.8 场景/预制体资产并直接入库，Editor 打开即「所见即所得」 |
| **业务模块分层** | 1:1 对标 `client_unity_xlua` 与服务端：采用 `modules/{clock,player,login,lobby,chat,gomoku,shop,rank,replay}/{api,model,ctrl,ui}` + `constant/` + `core/` + `net/` + `proto/` + `config/` 分层拓扑 |
| **零硬编码常量体系** | 参考 `client_unity_xlua/Assets/LuaScripts/Constant/`，将事件名、窗口名、页面路由、层级、Toast 样式、网络参数与定时器、本地存储键、资源路径、主题色值及 UI 节点路径全部收口至 `assets/scripts/constant/`；业务数值全部收口至 Luban 3 张配置表，实现业务代码零魔法值与零魔法字符串 |

### 1.2 明确排除（Out of Scope）

- 本阶段不做 `CocosCreator.exe --build` 的 `web-desktop` / `wechatgame` / `windows` 无头打包构建产物验收（代码层面仍保持零 `eval`、零直接 DOM 操作、零 Node 内置依赖，不阻断后续跨平台构建）；
- 不修改服务端协议、端口、CORS 配置或新增玩法（已确认 `server/common/src/http/http_server.rs` 中 `AxumHttpServer` 默认开启全量 CORS，Cocos Editor 预览访问 `http://127.0.0.1:20000/game` 开箱即通）；
- 不向仓库提交超大 TTF 中文字体文件（Cocos Editor 预览与桌面端直接使用系统字体 `Microsoft YaHei` 渲染中文与玩家自由聊天输入）。

---

## 2. 四端客户端技术架构对照表

| 架构模块 | `client_vue/` (Vue 3) | `client_unity_xlua/` (Unity + xLua) | 本次实现 `client_cocos/` (Cocos 3.8.8) | 说明与取舍 |
| --- | --- | --- | --- | --- |
| **引擎与渲染** | Vue 3 + Vite 6 + CSS | Unity 2022 Built-in + UGUI | **Cocos Creator 3.8.8 2D UI (`Canvas 1280×720`)** | 轻量 2D 管线，Editor 浏览器预览即开即跑 |
| **开发语言** | TypeScript 5 | C# 底座 + Lua 5.3 业务 | **全栈 TypeScript 5（严格 `async / await`）** | 单语言贯通底座与业务，无跨语言桥接成本 |
| **Protobuf 方案** | `protobufjs` 静态 JS/TS | `starwing/lua-protobuf` + `pb.bytes` | **npm `protobufjs` + `long` 静态 ESM 模块 + `.d.ts`** | 经 `protobuf/导出协议.bat` 与 Vue/Unity 同步导出，自动做 Cocos 3.8.8 ESM 兼容修补 |
| **HTTP 寻址** | `fetch` (`/game`) | `UnityWebRequest` | **`HttpClient.getJson()`（`fetch` + `async / await`）** | 留空默认回退 `http://127.0.0.1:20000/game`，服务端已开 CORS |
| **长连接传输** | 原生 `WebSocket` | .NET `ClientWebSocket` | **`NetClient`（原生 `WebSocket` + `async / await` 握手）** | 握手完成 `await connect()` 返回；10s 心跳与主线程派发统一管理 |
| **传输加密** | `node-forge` | .NET `RSA` + `Aes` | **纯 TS 零依赖 `CryptClientCodec.ts`** | BigInt RSA-1024 + AES-128-ECB/PKCS7 + varint32，单测与 `node-forge` 交叉校验 |
| **配置表管线** | Luban `typescript-json`（静态导入） | Luban `lua-lua`（纯 Lua 表） | **Luban `typescript-json` + `resources/config/*.json`** | 启动期 `await ConfigManager.loadAll()` 通过 `resources.loadDir` 加载 |
| **UI 与资产体系** | Vue SFC 组件 | `Boot.unity` + 10 个 `Resources/*.prefab` | **`Boot.scene` + 10 个 `resources/prefabs/*.prefab`** | **Prefab 零自定义脚本**，仅由 TS `BaseUI` 运行期按路径绑定，杜绝 Missing Script |
| **代码组织** | 单 `gameStore.ts` + 组件 | `Modules/*/{api,model,ctrl,ui}` | **`modules/*/{api,model,ctrl,ui}`** | 1:1 对齐 Unity 版与服务端 Rust 领域模块 |
| **中文字体与圆角** | 浏览器系统字体 + CSS 圆角 | 持久化中文 TTF + 圆角切片 PNG | **系统字体 `Microsoft YaHei` + 轻量圆角 9-slice PNG** | 仓库零大字体文件，编辑器打开 Prefab 即所见即所得 |

---

## 3. 工程目录拓扑规划

### 3.1 `client_cocos/` 目录结构

```text
client_cocos/
├── package.json                            # 依赖：protobufjs、long；devDependencies：protobufjs-cli、typescript、tsx（或 Node 内置测试）
├── tsconfig.json                           # 继承 Cocos 3.8.8 自动生成的 temp/tsconfig.cocos.json + 严格类型配置
├── settings/                               # Cocos Creator 3.8.8 工程配置（1280×720、适配策略、启动场景 Boot.scene 等）
│   └── v2/packages/
│       ├── project.json                    # designResolution: 1280×720, fitWidth: true, fitHeight: true
│       └── scene.json                      # 默认打开 Boot.scene
├── tools/                                  # 离线工具与自动化验证脚本（不进 assets 运行时编译）
│   ├── patch_proto_esm.mjs                 # 供 protobuf/导出协议.bat 调用：修补 game_proto.js 适配 Cocos 3.8.8 ESM + Long
│   ├── gen_ui_assets.mjs                   # 确定性一键生成圆角切片/棋盘/棋子 PNG、Boot.scene、10 个零脚本 .prefab 及完整 .meta
│   └── verify_all.mjs                      # 离线门禁测试：CryptClientCodec 交叉校验 + protobufjs 编解码 + Luban 加载 + Prefab 零脚本扫描
└── assets/
    ├── scenes/
    │   └── Boot.scene                      # 唯一启动场景（Canvas 1280×720 + Camera + 根节点 GameApp，仅此处挂 1 个引导组件）
    ├── resources/
    │   ├── config/                         # Luban 自动导出（excel/导出配置.bat）：JsonAsset 资源目录
    │   │   ├── tbglobalconfig.json
    │   │   ├── tbrankconfig.json
    │   │   └── tbshopconfig.json
    │   ├── ui/                             # gen_ui_assets.mjs 生成的轻量静态图元（总计 < 30KB，支持 Editor 所见即所得）
    │   │   ├── WhiteSquare.png             # 4×4 纯白贴图（用于全屏底色/遮罩/分割线）
    │   │   ├── RoundedRect12.png           # 9-slice 圆角卡片与按钮底图（border=12）
    │   │   ├── RoundedPill.png             # 9-slice 胶囊徽章与 Toast 底图
    │   │   ├── StoneBlack.png              # 抗锯齿黑子精灵（含高光质感）
    │   │   ├── StoneWhite.png              # 抗锯齿白子精灵（含描边阴影）
    │   │   ├── LastMoveDot.png             # 最新落子高亮红点精灵
    │   │   └── GobanBoard15.png            # 高清木纹 15×15 棋盘网格 + 5 星位贴图
    │   └── prefabs/                        # 10 个独立 UI 预制体（严格零自定义脚本，仅含 Cocos 内置组件 + Cover/... 节点）
    │       ├── LoginUI.prefab
    │       ├── LobbyUI.prefab
    │       ├── GomokuRoomUI.prefab
    │       ├── DrawOfferModalUI.prefab
    │       ├── GameOverModalUI.prefab
    │       ├── ShopModalUI.prefab
    │       ├── RankModalUI.prefab
    │       ├── ReplayModalUI.prefab
    │       ├── ToastUI.prefab
    │       └── WaitingUI.prefab
    └── scripts/
        ├── GameApp.ts                      # 唯一挂在 Boot.scene 的 Component：async onLoad -> 初始化配置/UI/模块/Tick 驱动
        ├── constant/                       # 零硬编码常量总包（1:1 承接 client_unity_xlua/Assets/LuaScripts/Constant/ 并按 Cocos 扩展）
        │   ├── EventConst.ts               # 全量内部领域事件名称常量（与 Unity EventConst.lua 一一对齐，统一 XxxEvent）
        │   ├── UIOrderConst.ts             # 层级常量（MainBase=100, ModalBase=1000, Toast=10000, Waiting=20000, WaitingBox=30000）
        │   ├── UIWindowConst.ts            # 全部 10 个 UI 窗口名称常量（与 Unity UIWindowConst.lua 一一对齐）
        │   ├── ScreenConst.ts              # 顶层页面路由枚举（Login / Lobby / Room）
        │   ├── ToastKindConst.ts           # Toast 样式枚举（Info / Ok / Error）
        │   ├── NetConst.ts                 # 网络与定时常量（默认 Portal、/game、/ws、HTTP 超时、10s 心跳、0.6s 回放步进、3.6s Toast 等）
        │   ├── StorageKeyConst.ts          # sys.localStorage 持久化键名常量（上次账号名、上次 Portal 地址）
        │   ├── ResPathConst.ts             # resources 目录、Prefab 前缀、Luban 配置目录与 UI 图元精灵路径常量
        │   ├── ThemeColorConst.ts          # 「清风棋亭」全套色值常量（十六进制与 Color 统一管理）
        │   └── UINodePathConst.ts          # 全部 10 个 Prefab 的 Cover/... 节点语义路径常量（消除 UI 绑定魔法路径）
        ├── core/                           # 公共框架底座（零业务耦合，纯 async / await）
        │   ├── EventBus.ts                 # 强类型事件总线（支持 sync/async 订阅与统一解绑）
        │   ├── FormatUtil.ts               # 无状态格式化工具（Asia/Shanghai 时区时间、价格、积分、终局原因、棋谱步骤）
        │   ├── StorageUtil.ts              # 封装 sys.localStorage（记忆上次登录账号与 Portal 地址）
        │   ├── ResourceLoader.ts           # 封装 resources.load / loadDir 为 async / await（零回调暴露）
        │   ├── BaseUI.ts                   # 按节点路径绑定内置控件、统一按钮防重入点击与事件自动注销
        │   ├── UIManager.ts                # async showWindow / hideWindow / hideAllWindows + 4 层挂载容器管理
        │   ├── ToastManager.ts             # 堆叠式顶部居中圆角胶囊提示条（info / ok / error，3.6s 自动销毁）
        │   └── WaitingManager.ts           # 全局防穿透加载遮罩
        ├── net/                            # 纯网络与协议加解密层（全部 async / await）
        │   ├── CryptClientCodec.ts         # 纯 TS 零依赖：BigInt RSA-1024 + SPKI DER + PKCS1v15 + AES-128-ECB/PKCS7 + varint32
        │   ├── HttpClient.ts               # async getGameWsUrl(portalBaseUrl)（fetch + 超时控制 + no-store）
        │   ├── ProtoCodec.ts               # 注册 protobuf.util.Long，封装 ClientMsg 与业务消息编解码及 int64 安全转 number
        │   ├── NetClient.ts                # async connect(wsUrl) 加密握手 + 10s 心跳 + msgId 路由表分发 + 断线通知
        │   └── ErrorText.ts                # ErrorCode -> 中文错误提示（动态读取 Luban chatMaxContentLen）
        ├── proto/                          # 仅存放 protobuf/导出协议.bat 自动生成的产物
        │   ├── game_proto.js               # 静态 ESM 协议代码（经 patch_proto_esm.mjs 适配 Cocos 3.8.8）
        │   └── game_proto.d.ts             # TypeScript 强类型声明
        ├── config/                         # Luban 配置表接入层
        │   ├── gen/
        │   │   └── schema.ts               # Luban 自动生成的 TS Schema（Tables / GlobalConfig / RankConfig / ShopConfig）
        │   └── ConfigManager.ts            # async loadAll() 加载 resources/config/*.json 并提供只读查询接口
        └── modules/                        # 1:1 对标 client_unity_xlua 与服务端 server/game/src/modules/
            ├── ModuleRegistry.ts           # 统一初始化、注册协议路由、生命周期清理与每秒 Tick 驱动
            ├── clock/
            │   ├── model/ClockModel.ts
            │   └── ctrl/ClockCtrl.ts       # 服务端逻辑时钟同步 + Asia/Shanghai 每秒刷新
            ├── player/
            │   ├── model/PlayerModel.ts
            │   └── ctrl/PlayerCtrl.ts      # 玩家主档、欢乐豆、积分、战绩与跨天刷新
            ├── login/
            │   ├── api/LoginApi.ts         # AccountLogin / SectorList / PlayerLogin
            │   ├── model/LoginModel.ts
            │   ├── ctrl/LoginCtrl.ts       # async login() 全链路编排（Portal -> WS 握手 -> 账号/区服/角色登录 -> 断线重连恢复）
            │   └── ui/LoginUI.ts
            ├── lobby/
            │   ├── api/LobbyApi.ts         # GomokuMatchStart / GomokuMatchCancel
            │   ├── model/LobbyModel.ts
            │   ├── ctrl/LobbyCtrl.ts       # 快速匹配入队/扣豆/取消退豆/匹配成功切房
            │   └── ui/LobbyUI.ts
            ├── chat/
            │   ├── api/ChatApi.ts          # ChatSend
            │   ├── model/ChatModel.ts      # 近 chatHistoryLimit 条房聊缓冲
            │   └── ctrl/ChatCtrl.ts
            ├── gomoku/
            │   ├── api/GomokuApi.ts        # Move / Resign / DrawOffer / DrawRespond
            │   ├── model/GomokuModel.ts    # 棋盘、座位、回合、最新落子、求和状态、终局明细
            │   ├── ctrl/GomokuCtrl.ts
            │   └── ui/
            │       ├── GomokuBoardWidget.ts # 复用棋盘组件逻辑（对弈与棋谱回放共用 15×15 网格点击、棋子池与红点标记）
            │       ├── GomokuRoomUI.ts
            │       ├── DrawOfferModalUI.ts
            │       └── GameOverModalUI.ts
            ├── shop/
            │   ├── api/ShopApi.ts          # ShopList / ShopBuy
            │   ├── model/ShopModel.ts
            │   ├── ctrl/ShopCtrl.ts
            │   └── ui/ShopModalUI.ts
            ├── rank/
            │   ├── api/RankApi.ts          # RankList
            │   ├── model/RankModel.ts
            │   ├── ctrl/RankCtrl.ts
            │   └── ui/RankModalUI.ts
            └── replay/
                ├── api/ReplayApi.ts        # GomokuReplayList / GomokuReplayPlay
                ├── model/ReplayModel.ts
                ├── ctrl/ReplayCtrl.ts      # 历史棋谱加载 + 0.6s 自动播放步进驱动
                └── ui/ReplayModalUI.ts
```

### 3.2 跨仓库同步改动清单

| 文件 / 目录 | 变更说明 |
| --- | --- |
| `protobuf/导出协议.bat` | 保留 `1/3`（Vue）与 `2/3`（Unity），新增 **`3/3`（Cocos）**：基于 `client_cocos` 的 `pbjs`/`pbts` 导出静态协议至 `client_cocos/assets/scripts/proto/game_proto.js` & `.d.ts`，并调用 `client_cocos/tools/patch_proto_esm.mjs` 完成 Cocos 3.8.8 ESM 兼容修补 |
| `excel/导出配置.bat` | 保留 `1/4`（服务端）、`2/4`（Vue）、`3/4`（Unity），新增 **`4/4`（Cocos）**：使用 Luban 4.11 `-t client -c typescript-json -d json`（本机 .NET 8 与 Docker 自动降级双分支同步新增）输出至 `client_cocos/assets/resources/config` 与 `client_cocos/assets/scripts/config/gen` |
| `.gitignore` | 新增 Cocos Creator 3.8.8 标准忽略项（`client_cocos/library/`、`client_cocos/temp/`、`client_cocos/local/`、`client_cocos/build/`、`client_cocos/profiles/`、`client_cocos/node_modules/`、`client_cocos/.creator/` 等；**保留** `assets/`、`settings/`、`tools/`、`package.json`、`tsconfig.json`） |

---

## 4. `protobufjs` 在 Cocos Creator 3.8.8 中的集成与防坑方案

### 4.1 为什么采用 `npm protobufjs + long + 静态 ESM + 自动后处理`

Cocos Creator 3.8.8 底层采用 SystemJS + Rollup 编译 `assets/` 与 `node_modules/`，直接照搬 Vue 端的 `pbjs -w es6` 产物通常会踩中以下 3 个高频坑：

1. **命名空间导入兼容坑**：`pbjs -w es6` 首行生成 `import * as $protobuf from "protobufjs/minimal";`，在 Cocos 3.8.8 编译 CJS 包 `protobufjs/minimal` 时，命名空间导出有时被包装在 `default` 字段下，导致运行时 `$protobuf.Reader` 为 `undefined`。
   - **解法**：`tools/patch_proto_esm.mjs` 在 `protobuf/导出协议.bat` 执行末尾自动将头部规范化为：
     ```ts
     import $protobufNamespace from "protobufjs/minimal.js";
     import * as $protobufStar from "protobufjs/minimal.js";
     const $protobuf = ($protobufNamespace && $protobufNamespace.Reader)
       ? $protobufNamespace
       : (($protobufStar as any).default ?? $protobufStar);
     ```
     无论在 Cocos Creator 3.8.8 编辑器预览、Rollup 构建还是纯 Node ESM 单元测试环境下均可 100% 稳定解析。
2. **`int64` 精度与 `Long` 注册坑**：协议中大量核心字段为 `int64`（`playerId`、`beans`、`roomId`、`serverTime`、`clientTime`、`replayId`、`endedAt`、`expiresAt`、`msgUid`、`timestamp`），若未显式绑定 `long` 库，`protobufjs` 会退化为仅 32 位运算或抛异常。
   - **解法**：安装 `long` 依赖，在 `ProtoCodec.ts` 模块加载时执行 `protobuf.util.Long = Long; protobuf.configure();`，并提供统一辅助 `toSafeNumber(v)`（安全转换 `number | Long | null | undefined`）与 `toProtoLong(n)`。
3. **零 `eval` / `new Function`**：静态模块模式完全避免运行时动态生成编解码函数，启动即用、性能最优、强 TypeScript 类型检查，且天然兼容后续拓展微信小游戏。

### 4.2 `protobuf/导出协议.bat` 第 3 步流程

```bat
echo [protobuf] 3/3 正在导出 Cocos 3.8.8 静态 ESM 协议代码...
pushd "%COCOS_DIR%"
call npx pbjs -t static-module -w es6 --keep-case --no-beautify -o "%COCOS_PROTO_OUT%\game_proto.js" !PROTO_FILES!
call npx pbts -o "%COCOS_PROTO_OUT%\game_proto.d.ts" "%COCOS_PROTO_OUT%\game_proto.js"
node "%COCOS_DIR%\tools\patch_proto_esm.mjs" "%COCOS_PROTO_OUT%\game_proto.js" "%COCOS_PROTO_OUT%\game_proto.d.ts"
popd
```

---

## 5. Luban 4.11 配置表管线与业务接入设计

### 5.1 导出目标与资源加载

- `excel/导出配置.bat` 新增第 `4/4` 步（.NET 8 本机与 Docker `mcr.microsoft.com/dotnet/runtime:8.0` 双分支一致）：
  - `-t client -c typescript-json -d json`
  - `outputCodeDir` -> `client_cocos/assets/scripts/config/gen`（生成 `schema.ts`）
  - `outputDataDir` -> `client_cocos/assets/resources/config`（生成 `tbglobalconfig.json`、`tbrankconfig.json`、`tbshopconfig.json`）
- `ConfigManager.ts` 启动加载（纯 `async / await`，零回调）：
  ```ts
  export class ConfigManager {
      private static tables: Tables | null = null;

      public static async loadAll(): Promise<void> {
          const assets = await ResourceLoader.loadDir<JsonAsset>('config', JsonAsset);
          const jsonMap = new Map<string, unknown>();
          for (const asset of assets) {
              jsonMap.set(asset.name.toLowerCase(), asset.json);
          }
          this.tables = new Tables((file: string) => {
              const data = jsonMap.get(file.toLowerCase());
              if (data === undefined) {
                  throw new Error(`未找到 Cocos Luban 配置表数据: ${file}`);
              }
              return data;
          });
      }
  }
  ```

### 5.2 全量配置表消费映射（零硬编码）

| 配置表 | 字段 | Cocos 客户端消费点 |
| --- | --- | --- |
| `TbGlobalConfig` | `defaultSectorId` / `defaultSectorName` | `LoginUI` 按钮文案（「进入 1 服棋亭」）、`LobbyUI` 区服徽章、登录缺省 `sectorId` |
| `TbGlobalConfig` | `matchEntryFee` / `scoreWinDelta` / `scoreLoseDelta` | `LobbyUI` 匹配规则文案动态拼接 |
| `TbGlobalConfig` | `boardSize` | 棋盘边长（15）、棋盘数组初始化 `boardSize * boardSize`、`GomokuBoardWidget` 坐标换算与回放棋盘 |
| `TbGlobalConfig` | `replayRetentionHours` | `LobbyUI` 棋谱卡片与 `ReplayModalUI` 标题动态拼接 |
| `TbGlobalConfig` | `chatHistoryLimit` / `chatMaxContentLen` | `ChatModel` 保留上限裁剪、`GomokuRoomUI` 提示文案与 `EditBox.maxLength`、`ErrorText` 提示 |
| `TbGlobalConfig` | `initScore` | `PlayerModel` / `GomokuModel` 缺省积分兜底 |
| `TbRankConfig` | `rankId` / `name` / `defaultLimit` / `desc` | `RankModalUI` Tab 名称/副标题说明、`RankCtrl` 查询 `topN` 参数 |
| `TbShopConfig` | `shopId` / `name` / `beans` / `priceFen` / `dailyLimit` / `iconKey` / `sortOrder` | `LobbyUI` 免费领豆副标题、`ShopModel` 货架缺省字段兜底与 `sortOrder` 排序 |

### 5.3 零硬编码治理规范（Luban 配置表 + `constant/` 常量总包双收口）

参考 `client_unity_xlua/Assets/LuaScripts/Constant/` 的治理实践，整个 `client_cocos` 工程遵循**两层收口、业务代码零魔法值**原则：

1. **策划可调业务参数 → 100% 走 Luban 配置表（`ConfigManager`）**：如初始分、入场豆、胜负积分变动、棋盘边长、棋谱保留时长、聊天上限/字数、默认区服、商城货架与排行榜 Tab 元信息，禁止在代码中手写数值或名称兜底。
2. **程序级固定标识与协议常量 → 100% 走 `assets/scripts/constant/` 与 `proto` 枚举**：
   - `EventConst.ts`：与 `client_unity_xlua` 的 `EventConst.lua` 保持事件命名一致（`NetDisconnectedEvent`、`SessionResetEvent`、`ClockUpdatedEvent`、`PlayerUpdatedEvent`、`LoginStateChangedEvent`、`LoginEnterRoomEvent`、`MatchUpdatedEvent`、`MatchSuccessEvent`、`RoomUpdatedEvent`、`ChatUpdatedEvent`、`ShopUpdatedEvent`、`RankUpdatedEvent`、`ReplayListUpdatedEvent`、`ReplayActionsUpdatedEvent`）；
   - `ScreenConst.ts` / `ToastKindConst.ts` / `UIOrderConst.ts` / `UIWindowConst.ts`：与 Unity `Constant/` 下 4 个同名文件逐项对齐；
   - `NetConst.ts` / `StorageKeyConst.ts` / `ResPathConst.ts` / `ThemeColorConst.ts` / `UINodePathConst.ts`：集中托管默认地址、超时、心跳与回放间隔、本地存储 Key、资源路径、主题色值与 Prefab 节点路径，彻底消除业务模块中的裸字符串与魔法数字；
   - 全部 `MsgId`、`ErrorCode`、`LoginType`、`GomokuPieceColor`、`GomokuGameOverReason`、`GomokuReplayActionKind`、`ChatChannel`、`RankType` 统一从 `proto` 自动生成的强类型枚举读取。

---

## 6. 传输加密、网络通信与全链路 `async / await` 规范

### 6.1 严禁业务回调：`async / await` 统一抽象边界

本项目在全代码库贯彻**「底座封一次，业务零回调」**：

1. **资源加载（`ResourceLoader.ts`）**：
   - 将 Cocos 原生回调式 `resources.load(path, type, cb)` / `resources.loadDir(dir, type, cb)` 封装为 `async load<T>(path, type): Promise<T>`、`async loadDir<T>(dir, type): Promise<T[]>` 与 `async instantiatePrefab(path): Promise<Node>`。
2. **HTTP 寻址（`HttpClient.ts`）**：
   - 使用标准 `await fetch(url, { method: 'GET', cache: 'no-store', signal })`（附 `AbortController` 8 秒超时），默认空地址回退为 `http://127.0.0.1:20000`，返回 `Promise<string>`（`ws://{host}:{port}/ws`）。
3. **WebSocket 加密连接（`NetClient.ts`）**：
   - `await netClient.connect(wsUrl)`：内部封装 `WebSocket` 打开 -> 发送 RSA SPKI DER 首包 -> 等待并解密服务端 AES-128 密钥首帧 -> 完成握手后 `resolve()`；任一步失败或超期直接 `reject(error)`，调用方 `LoginCtrl.login()` 可以写成极度清晰的线性代码：
     ```ts
     public async login(accountName: string, portalUrl: string): Promise<void> {
         const trimmed = accountName.trim();
         if (!trimmed) {
             ToastManager.show('请输入账号名', ToastKindConst.Error);
             return;
         }
         WaitingManager.show(`正在连接并进入${ConfigManager.global().defaultSectorName}...`);
         try {
             const wsUrl = await HttpClient.fetchGameWsUrl(portalUrl);
             await NetClient.connect(wsUrl);
             LoginApi.sendAccountLogin(trimmed);
         } catch (err) {
             WaitingManager.hide();
             ToastManager.show(FormatUtil.formatError(err), ToastKindConst.Error);
         }
     }
     ```
4. **窗口打开与切换（`UIManager.ts`）**：
   - `await UIManager.showWindow(UIWindowConst.LobbyUI)` 异步加载并缓存 Prefab 实例，无需在打开窗口时传入 `onLoaded` 回调。
5. **UI 按钮事件与错误兜底（`BaseUI.ts`）**：
   - 控件绑定统一通过 `this.bindClick('Cover/...', () => this.onStartMatchClick())` 注册至组件内部清理列表（支持 `async` 处理函数并自动 `try/catch` 上报 Toast，防止未捕获 Promise rejection）；关闭/销毁视图时自动注销所有监听，避免内存泄漏。

### 6.2 纯 TypeScript 零依赖 `CryptClientCodec.ts` 设计

与 `server/common` 的 `CryptSession` 及 `client_vue/src/net/cryptClientCodec.ts` 保持 **100% 字节级一致**：

1. **RSA-1024 密钥生成与 SPKI DER 导出**：
   - 使用浏览器/V8 原生 CSPRNG `crypto.getRandomValues` 生成随机大奇数，结合小素数筛 + **Miller-Rabin 素性测试**（`BigInt` 模幂运算）生成两个 512-bit 素数 `p`、`q`（公开指数固定 `e = 65537n`），计算 `n = p * q`、`d = e^-1 mod φ(n)` 及 CRT 参数（`dp`、`dq`、`qInv`，将解密耗时降至 ~1ms 级）；
   - 按标准 ASN.1 DER 编码构造 `SubjectPublicKeyInfo`（`SEQUENCE { AlgorithmIdentifier(rsaEncryption 1.2.840.113549.1.1.1, NULL), BIT STRING { SEQUENCE { INTEGER n, INTEGER e } } }`）；
   - 前置 `varint32` 长度头作为握手首帧发出。
2. **RSAES-PKCS1-V1_5 解密服务端 AES-128 密钥**：
   - 收到服务端首个 `varint32` 帧后，执行 CRT 模幂 `m = c^d mod n` -> 定长 128 字节大端序列 -> 严格校验 `0x00 0x02 <>=8 字节非零填充> 0x00 <16 字节 AES 密钥>` -> 取出 16 字节原始 AES-128 密钥并标记握手完成。
3. **AES-128-ECB + PKCS7（与 PKCS5 等价）+ `varint32` 全帧加解密**：
   - 标准 FIPS-197 AES-128 轮密钥扩展（10 轮）、`SubBytes` / `ShiftRows` / `MixColumns` / `AddRoundKey` 与逆变换纯 TS 实现（~120 行，零外部依赖）；
   - 发送前对明文补足 1~16 字节 PKCS7 填充 -> 逐 16 字节块 ECB 加密 -> 前置 `varint32` 长度头；
   - 接收端维护内部 `Uint8Array` 粘包/半包缓存，逐帧读取 `varint32` -> AES-128-ECB 解密 -> 严格校验并剥离 PKCS7 填充 -> 返回明文 `ClientMsg` 字节流。
4. **交叉验证保证**：
   - `tools/verify_all.mjs` 直接加载 `client_cocos` 的 `CryptClientCodec` 与 `client_vue` 的 `node-forge` 进行双向互验：
     - `CryptClientCodec` 生成握手公钥帧 -> `node-forge` 解析 SPKI DER 并用 RSAES-PKCS1-V1_5 加密随机 16 字节 AES 密钥 -> `CryptClientCodec` 解密还原完全一致的 16 字节密钥；
     - 双方各自构造随机长度（0 / 1 / 15 / 16 / 17 / 512 / 4096 字节）明文帧并拆分为任意粘包/半包切片互解，逐字节 `deepStrictEqual` 断言通过。

---

## 7. 对标 Unity 的场景、无脚本 Prefab 规范与视觉还原方案

### 7.1 核心设计铁律：Prefab 零自定义业务脚本

```mermaid
flowchart TB
    Boot["Boot.scene<br/>Canvas (1280×720) + Camera + Main(GameApp.ts)"] --> UIMgr["UIManager.ts<br/>(4 层容器节点：Main / Modal / Toast / Waiting)"]
    UIMgr -- "await instantiatePrefab()" --> Prefab["resources/prefabs/*.prefab<br/>仅含 Cocos 内置 UI 组件 + Cover/... 节点<br/>【严格零自定义脚本】"]
    Prefab --> ViewTS["模块 UI 类 (如 LobbyUI.ts extends BaseUI)<br/>运行期按语义路径绑定节点与内置组件"]
    ViewTS --> Ctrl["模块 Ctrl / Api / Model<br/>(纯 async/await + EventBus)"]
    Ctrl <--> Net["NetClient + CryptClientCodec + ProtoCodec<br/>(WS RSA/AES + protobufjs)"]
    Ctrl --> Cfg["ConfigManager (Luban JSON)"]
```

- **唯一挂载自定义脚本的位置**：仅 `Boot.scene` 的 `Canvas` 根节点（或 `Main` 节点）挂载 1 个入口组件 `GameApp.ts`；
- **10 个业务 Prefab 全部零自定义脚本**：每个 Prefab 只包含 Cocos 引擎内置组件（`cc.Node`、`cc.UITransform`、`cc.Widget`、`cc.Sprite`、`cc.Label`、`cc.Button`、`cc.EditBox`、`cc.ScrollView`、`cc.Mask`、`cc.Layout`、`cc.UIOpacity`），任何脚本重命名、目录重构或 TS 编译刷新都**绝不可能**导致 Prefab 出现 Missing Script；
- **层级管理（`UIOrderConst.ts`）**：`GameApp` 在 `Canvas` 下创建 4 个固定顺序的分层根节点（`LayerMain`、`LayerModal`、`LayerToast`、`LayerWaiting`），对应 Unity 版 `100 / 1000 / 10000 / 20000` 层级语义，同层通过 `setSiblingIndex` 置顶。

### 7.2 全部 10 个 Prefab 清单（1:1 对标 `client_unity_xlua`）

| Prefab 路径 | 所属层级 | 对应模块 UI 类 | 核心节点与交互（`Cover/...` 路径规范） |
| --- | --- | --- | --- |
| `prefabs/LoginUI.prefab` | `LayerMain` | `LoginUI.ts` | 品牌徽章、主标题「清风棋亭 · 经典五子棋」、账号 `EditBox`（默认随机 `棋客_XXXX` 且支持记忆）、Portal 地址 `EditBox`（留空默认 `http://127.0.0.1:20000`）、进入区服 `Button`（回车/点击触发 `await LoginCtrl.login()`） |
| `prefabs/LobbyUI.prefab` | `LayerMain` | `LobbyUI.ts` | 顶部栏（Logo、区服徽章、每秒刷新 `Asia/Shanghai` 逻辑时钟、昵称/欢乐豆/竞技积分/战绩、退出按钮）、中央快速匹配卡（开始匹配 / 排队中人数与取消退豆按钮）、底部 3 张功能入口卡（棋亭商城 / 双维度排行榜 / 棋谱回放） |
| `prefabs/GomokuRoomUI.prefab` | `LayerMain` | `GomokuRoomUI.ts` | 顶部栏（房间号、回合徽章、总手数、求和/认输/返回大厅）、左侧双方座位卡（执子颜色/积分/在线离线态/当前执手金边高亮）+ 15×15 棋盘区（`GobanBoard15.png` 底图 + 统一落子点击板 + 黑白棋子精灵容器 + 最新落子红点）、右侧近 50 条房聊面板（`ScrollView` 自动滚底 + `EditBox` + 发送按钮） |
| `prefabs/DrawOfferModalUI.prefab` | `LayerModal` | `DrawOfferModalUI.ts` | 全屏半透明遮罩 + 对手昵称求和提示 + 「同意和棋」/「拒绝继续」按钮 |
| `prefabs/GameOverModalUI.prefab` | `LayerModal` | `GameOverModalUI.ts` | 胜负/和棋标题、终局原因、双方结算明细列表（棋手/执子/积分变动/当前积分/当前豆子）+ 「返回大厅」按钮 |
| `prefabs/ShopModalUI.prefab` | `LayerModal` | `ShopModalUI.ts` | 逻辑日期副标题 + 商品卡片网格（名称/豆数/价格/今日限购进度/免费领或模拟购按钮，已领完置灰）+ 关闭按钮 |
| `prefabs/RankModalUI.prefab` | `LayerModal` | `RankModalUI.ts` | 积分榜/豆子榜切换 Tab（读取 `TbRankConfig`）+ 自身排名汇总条 + 前 N 名 `ScrollView` 列表 |
| `prefabs/ReplayModalUI.prefab` | `LayerModal` | `ReplayModalUI.ts` | 左侧 72h 终局棋谱 `ScrollView` 列表 + 右侧复用 `GomokuBoardWidget` 回放棋盘、当前步文案与 5 按钮控制条（起点 / 上一步 / 自动播放-暂停 / 下一步 / 终局） |
| `prefabs/ToastUI.prefab` | `LayerToast` | `ToastManager.ts` | 顶部居中圆角胶囊条（`info` 蓝灰 / `ok` 玉青 / `error` 猩红，3.6s 后淡出销毁） |
| `prefabs/WaitingUI.prefab` | `LayerWaiting` | `WaitingManager.ts` | 全屏防穿透拦截遮罩 + 居中圆角状态卡与提示文本 |

### 7.3 「清风棋亭」视觉规范与 `tools/gen_ui_assets.mjs`

- **配色规范（1:1 对齐 `client_vue` 与 `client_unity_xlua`）**：
  - 主背景 `#0F172A` / `#1F2937`；卡片底面 `#1E293B`（92%~95% 不透明）；
  - 金琥珀主强调色 `#F59E0B` / `#FBBF24`；玉青辅助强调色 `#34D399`；危险/离线/红点 `#DC2626` / `#EF4444` / `#F87171`；
  - 正文 `#F1F5F9` / 次要文本 `#CBD5E1` / 弱提示 `#94A3B8`；
  - 15×15 木纹棋盘盘面 `#E5B974`、网格线 `#5B3B14`、5 星位 `(3,3)(11,3)(7,7)(3,11)(11,11)` `#4B2F0E`；黑子 `#18181B`、白子 `#F8FAFC`。
- **棋盘点击与渲染优化**：
  - 不在 Prefab 中堆叠 225 个 `Button` 节点（减少反序列化与节点开销），而是在 `GomokuRoomUI.prefab` 与 `ReplayModalUI.prefab` 中放置 **底图节点（`GobanBoard15.png`）+ 棋子层节点 + 红点标记节点**，运行期由 `GomokuBoardWidget` 通过单节点触摸坐标换算 `(x, y)` 并按需复用棋子池精灵节点，点击精准、渲染批次极低、且编辑器中即可直观看到完整 15×15 棋盘位置与尺寸。
- **离线确定性生成脚本（`tools/gen_ui_assets.mjs`）**：
  - 纯 Node.js 实现（零额外原生依赖），按固定确定性 UUID 生成：
    1. 全部 7 张轻量 PNG（含 9-slice 边界配置的 `.png.meta`）；
    2. 符合 Cocos Creator 3.8.8 资产格式的 `Boot.scene` 与 10 个零脚本 `.prefab` 及对应 `.meta`；
  - 生成产物直接提交入库，在 Cocos Creator 3.8.8 打开 `client_cocos` 即可直接双击查看/微调任何 Prefab 或点击预览按钮运行。

---

## 8. 全链路业务功能复刻核对矩阵

| 业务链路 | 上行协议 | 下行响应 / 推送 | 关键体验与边界校验 |
| --- | --- | --- | --- |
| **登录与跨服占位** | HTTP `GET /game` → WS RSA/AES 握手 → `AccountLoginReq` → `SectorListReq` → `PlayerLoginReq` | `AccountLoginResp` / `SectorListResp` / `PlayerLoginResp` / `PlayerLoginFinishPush` / `AccountFailPush` / `AccountLogoutPush` | 顶号互踢提示并返回登录页；若 `inRoom=true` 自动切入房间并恢复棋盘与房聊；`sys.localStorage` 记忆账号与 Portal |
| **心跳与逻辑时钟** | `HeartBeatReq`（10s 周期） | `HeartBeatResp` / `GameTimeSyncPush` / `PlayerDayChangedPush` | 实时校准 `serverTimeOffset`，每秒刷新 `Asia/Shanghai` 逻辑时钟；跨天自动同步主档并提示商城刷新 |
| **快速匹配与退豆** | `GomokuMatchStartReq` / `GomokuMatchCancelReq` | `GomokuMatchStartResp` / `GomokuMatchCancelResp` / `GomokuMatchSuccessPush` | 入队即时预扣 `matchEntryFee` 豆并展示排队人数；取消全额退豆；豆子不足提示前往商城 |
| **15×15 对弈与房聊** | `GomokuMoveReq` / `GomokuResignReq` / `GomokuDrawOfferReq` / `GomokuDrawRespondReq` / `ChatSendReq` | `GomokuRoomSnapshotPush` / `GomokuMoveResp` / `GomokuMovePush` / `GomokuDrawOfferPush` / `GomokuDrawResultPush` / `GomokuPlayerStatusPush` / `GomokuGameOverPush` / `ChatMessagePush` | 轮次控制、已有子防重、最新落子红点、对手离线/重连提示、求和互斥、近 `chatHistoryLimit` 条房聊自动滚底、终局结算弹窗 |
| **棋亭商城** | `ShopListReq` / `ShopBuyReq` | `ShopListResp` / `ShopBuyResp` / `ShopShelfPush` | 上海逻辑日限购显示、每日免费领豆与模拟购买、已领完置灰、到账 Toast 与欢乐豆即时同步 |
| **双维度排行榜** | `RankListReq` | `RankListResp` | 积分榜（`1`）/ 豆子榜（`2`）实时切换、展示自身排名与数值、请求 `topN` 取自 `TbRankConfig.defaultLimit` |
| **72h 棋谱回放** | `GomokuReplayListReq` / `GomokuReplayPlayReq` | `GomokuReplayListResp` / `GomokuReplayPlayResp` | 左侧 72h 对局列表、右侧支持起点/上一步/0.6s 自动播放-暂停/下一步/终局，完整展示落子/认输/求和/拒绝/同意事件 |

---

## 9. 分阶段实施计划与自动化验收门禁

审核通过后，按以下 6 个里程碑顺序推进：

1. **阶段一：Cocos 3.8.8 工程骨架与依赖初始化**
   - 初始化 `client_cocos/` 基础目录、`package.json`（`protobufjs` / `long` / `protobufjs-cli` / `typescript`）、`tsconfig.json`、`settings/v2/packages/*` 与仓库 `.gitignore` 规则，执行 `npm install`。
2. **阶段二：协议与 Luban 三/四端导表管线打通**
   - 编写 `tools/patch_proto_esm.mjs`，扩展 `protobuf/导出协议.bat` 新增 Cocos 导出步并实测执行；
   - 扩展 `excel/导出配置.bat` 新增 Cocos `typescript-json` 导出步并实测执行，产出 `schema.ts` 与 `assets/resources/config/*.json`。
3. **阶段三：核心底座、纯 TS 加密层与网络层（全 `async / await`）**
   - 实现 `constant/*`、`core/*`（`EventBus`、`FormatUtil`、`StorageUtil`、`ResourceLoader`、`BaseUI`、`UIManager`、`ToastManager`、`WaitingManager`）、`config/ConfigManager.ts`、`net/*`（`CryptClientCodec`、`HttpClient`、`ProtoCodec`、`NetClient`、`ErrorText`）。
4. **阶段四：确定性 UI 资产生成器与 10 个无脚本 Prefab 生成**
   - 编写并运行 `tools/gen_ui_assets.mjs`，产出 7 张轻量 PNG（含 9-slice `.meta`）、`Boot.scene` 与 10 个零自定义脚本的 `assets/resources/prefabs/*.prefab` 及完整 `.meta`（严格核对 Cocos 3.8.8 序列化格式）。
5. **阶段五：9 大领域业务模块与 `GameApp` 装配**
   - 完整实现 `modules/{clock,player,login,lobby,chat,gomoku,shop,rank,replay}/{api,model,ctrl,ui}`、`ModuleRegistry.ts` 与 `GameApp.ts`。
6. **阶段六：全套自动化验收门禁**
   - **门禁 ①（三/四端导出脚本）**：`protobuf\导出协议.bat` 与 `excel\导出配置.bat` 一键零错执行，Vue / Unity / Cocos / 服务端产物全部就绪；
   - **门禁 ②（TypeScript 静态检查）**：在 `client_cocos/` 执行 `npx tsc --noEmit` 零报错通过；
   - **门禁 ③（离线闭环自检 `node tools/verify_all.mjs`）**：
     - `CryptClientCodec` 与 `client_vue` 的 `node-forge` 双向 RSA-1024 + AES-128-ECB/PKCS7 + varint32（含粘包/半包切片）逐字节交叉校验通过；
     - `protobufjs` 静态模块全量核心消息（含 `int64` 大整数）encode/decode 闭环通过；
     - Luban `Tables` 加载 `assets/resources/config/*.json` 校验 3 张表全部字段通过；
     - 资产完整性静态扫描：`Boot.scene` 与 10 个 `.prefab` JSON 结构合法、所有 UUID 引用闭合、且 **10 个 Prefab 零自定义业务脚本挂载**、业务代码无回调地狱且零散落硬编码魔法常量；
   - **门禁 ④（Editor 预览联调指导）**：在 Cocos Creator 3.8.8 打开 `client_cocos`，确认 `Boot.scene` 与全部 Prefab 无红错无 Missing Script，点击预览直接连通本地 10 容器服务端集群（双开浏览器窗口即可完成登录 → 匹配 → 15×15 对弈 → 房聊 → 求和/认输/结算 → 商城 → 双榜 → 72h 回放全流程）。

---

> 请审阅以上架构设计共识（`server/biz/04_Cocos_3.8.8_客户端架构设计.md`）。如有任何需要调整的模块、路径、Prefab 约定或验收项请直接指出；确认无误后我将按上述 6 个阶段正式开始编码实施。
