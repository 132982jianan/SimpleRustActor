--[[
 功能：业务模块与 UI 视图统一注册表（对标服务端 server/game/src/modules/mod.rs），
      单向依赖打破 Ctrl <-> UI 循环引用：UI 顶部直接 require Ctrl，本注册表集中完成 UI 与模块初始化。
--]]
local UIManager = require("Core.UIManager")
local UIWindowConst = require("Constant.UIWindowConst")
local ScreenConst = require("Constant.ScreenConst")

local ClockCtrl = require("Modules.Clock.ctrl.ClockCtrl")
local PlayerCtrl = require("Modules.Player.ctrl.PlayerCtrl")
local LoginCtrl = require("Modules.Login.ctrl.LoginCtrl")
local LobbyCtrl = require("Modules.Lobby.ctrl.LobbyCtrl")
local ChatCtrl = require("Modules.Chat.ctrl.ChatCtrl")
local GomokuCtrl = require("Modules.Gomoku.ctrl.GomokuCtrl")
local ShopCtrl = require("Modules.Shop.ctrl.ShopCtrl")
local RankCtrl = require("Modules.Rank.ctrl.RankCtrl")
local ReplayCtrl = require("Modules.Replay.ctrl.ReplayCtrl")

local LoginUI = require("Modules.Login.ui.LoginUI")
local LobbyUI = require("Modules.Lobby.ui.LobbyUI")
local GomokuRoomUI = require("Modules.Gomoku.ui.GomokuRoomUI")
local DrawOfferModalUI = require("Modules.Gomoku.ui.DrawOfferModalUI")
local GameOverModalUI = require("Modules.Gomoku.ui.GameOverModalUI")
local ShopModalUI = require("Modules.Shop.ui.ShopModalUI")
local RankModalUI = require("Modules.Rank.ui.RankModalUI")
local ReplayModalUI = require("Modules.Replay.ui.ReplayModalUI")

local ModuleRegistry = {}

local _orderedModules = {
    ClockCtrl,
    PlayerCtrl,
    LoginCtrl,
    LobbyCtrl,
    ChatCtrl,
    GomokuCtrl,
    ShopCtrl,
    RankCtrl,
    ReplayCtrl,
}

--- 初始化全部 UI 窗口映射与业务模块控制器
function ModuleRegistry.InitAll()
    -- 1. 集中注册全部主界面与业务弹窗（打破 Ctrl -> UI 反向依赖）
    UIManager.Register(UIWindowConst.LoginUI, LoginUI)
    UIManager.Register(UIWindowConst.LobbyUI, LobbyUI)
    UIManager.Register(UIWindowConst.GomokuRoomUI, GomokuRoomUI)
    UIManager.Register(UIWindowConst.DrawOfferModalUI, DrawOfferModalUI)
    UIManager.Register(UIWindowConst.GameOverModalUI, GameOverModalUI)
    UIManager.Register(UIWindowConst.ShopModalUI, ShopModalUI)
    UIManager.Register(UIWindowConst.RankModalUI, RankModalUI)
    UIManager.Register(UIWindowConst.ReplayModalUI, ReplayModalUI)

    -- 2. 按依赖顺序初始化全部业务模块控制器
    for i = 1, #_orderedModules do
        local m = _orderedModules[i]
        if m.Init then
            m.Init()
        end
    end
end

--- 驱动所有声明了 Tick 的业务模块（如逻辑时钟每秒刷新）
function ModuleRegistry.TickAll(dt)
    -- 1. 遍历已注册模块列表并调用其 Tick 方法
    for i = 1, #_orderedModules do
        local m = _orderedModules[i]
        if m.Tick then
            m.Tick(dt)
        end
    end
end

--- 打开客户端默认入口界面（登录页）
function ModuleRegistry.StartEntry()
    -- 1. 切换主页面至登录界面
    LoginCtrl.SwitchScreen(ScreenConst.Login)
end

return ModuleRegistry
