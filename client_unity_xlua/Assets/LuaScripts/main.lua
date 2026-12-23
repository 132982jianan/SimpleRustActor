--[[
 功能：Unity xLua 客户端最外层启动类（GameApp），负责统一编排配置表、网络层、UI 基础设施、
      全部业务模块的启动初始化、每帧驱动与退出停机清理。
--]]
local Class = require("Core.Class")
local ConfigManager = require("Config.ConfigManager")
local NetClient = require("Net.NetClient")
local UIManager = require("Core.UIManager")
local ToastManager = require("Core.ToastManager")
local WaitingManager = require("Core.WaitingManager")
local EventBus = require("Core.EventBus")
local ModuleRegistry = require("Modules.ModuleRegistry")

local GameApp = Class("GameApp")

--- 构造函数：初始化运行状态标记
function GameApp:Ctor()
    -- 1. 初始化启动状态标志
    self._started = false
end

--- 启动客户端全部基础设施与业务模块，并进入登录界面
function GameApp:Start()
    -- 1. 幂等校验，防止重复启动
    if self._started then return end
    self._started = true

    -- 2. 初始化 Luban 配置表与 lua-protobuf 网络通信层
    ConfigManager.Init()
    NetClient.Init()

    -- 3. 绑定 Unity 全局 UI 根节点并初始化窗口、提示条与遮罩管理器
    local uiRoot = CS.SimpleRustActor.Main.UIRoot
    UIManager.Init(uiRoot)
    ToastManager.Init(uiRoot)
    WaitingManager.Init(uiRoot)

    -- 4. 初始化全部业务模块并打开入口登录界面
    ModuleRegistry.InitAll()
    ModuleRegistry.StartEntry()

    CS.UnityEngine.Debug.Log("[GameApp] 清风棋亭 Unity xLua + lua-protobuf 模块化客户端启动完成")
end

--- 每帧驱动网络心跳、各业务模块定时器、Toast 倒计时与 UI 帧更新
function GameApp:Update(dt)
    -- 1. 未启动时跳过帧更新
    if not self._started then return end

    -- 2. 依次推进网络层、业务模块、全局提示条与活动窗口
    NetClient.Tick(dt)
    ModuleRegistry.TickAll(dt)
    ToastManager.Tick(dt)
    UIManager.Tick(dt)
end

--- 应用退出或销毁 LuaEnv 前执行统一停机清理，防止 C# 委托泄漏
function GameApp:Shutdown()
    -- 1. 重置启动状态并销毁所有已打开的 UI 与全局提示
    if not self._started then return end
    self._started = false

    UIManager.HideAllWindow()
    ToastManager.Clear()
    WaitingManager.Destroy()

    -- 2. 清理全局事件总线与底层网络连接
    EventBus.ClearAll()
    NetClient.Disconnect()
end

-- 创建唯一启动类实例并桥接给 C# LuaManager 全局回调
local app = GameApp.New()

--- C# LuaManager 主循环每帧回调入口
function OnLuaUpdate(dt)
    -- 1. 转发每帧时间步长至唯一 GameApp 实例
    app:Update(dt)
end

--- C# LuaManager 退出停机回调入口
function OnLuaShutdown()
    -- 1. 通知唯一 GameApp 实例执行统一停机清理
    app:Shutdown()
end

app:Start()

return GameApp
