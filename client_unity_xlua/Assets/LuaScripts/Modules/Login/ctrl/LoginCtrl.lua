--[[
 功能：登录与会话控制器，负责 Portal HTTP 寻址、加密握手登录、区服进入、互踢登出与主界面路由切换。
--]]
local EventBus = require("Core.EventBus")
local EventConst = require("Constant.EventConst")
local ScreenConst = require("Constant.ScreenConst")
local UIWindowConst = require("Constant.UIWindowConst")
local ToastKindConst = require("Constant.ToastKindConst")
local FormatUtil = require("Core.FormatUtil")
local UIManager = require("Core.UIManager")
local ToastManager = require("Core.ToastManager")
local WaitingManager = require("Core.WaitingManager")
local ConfigManager = require("Config.ConfigManager")
local NetClient = require("Net.NetClient")
local ErrorText = require("Net.ErrorText")
local ProtoDefs = require("Proto.ProtoDefs")

local LoginModel = require("Modules.Login.model.LoginModel")
local LoginApi = require("Modules.Login.api.LoginApi")
local PlayerCtrl = require("Modules.Player.ctrl.PlayerCtrl")
local ClockCtrl = require("Modules.Clock.ctrl.ClockCtrl")

local M = ProtoDefs.MsgId
local E = ProtoDefs.ErrorCode
local Helper = CS.SimpleRustActor.UIRuntimeHelper

local LoginCtrl = {}

-- ==================== 生命周期函数 ====================

--- 初始化登录模块：注册 UI、内部事件与网络消息处理器
function LoginCtrl.Init()
    -- 1. 初始化登录数据模型
    LoginModel.Init()

    -- 2. 注册内部领域事件监听（_OnEventXxx）
    EventBus.On(EventConst.NetDisconnectedEvent, LoginCtrl._OnEventNetDisconnected)

    -- 3. 注册服务端网络消息处理器（_OnMsgXxx）
    NetClient.AddMsgListener(M.MsgAccountLoginResp, LoginCtrl._OnMsgAccountLoginResp)
    NetClient.AddMsgListener(M.MsgSectorListResp, LoginCtrl._OnMsgSectorListResp)
    NetClient.AddMsgListener(M.MsgPlayerLoginResp, LoginCtrl._OnMsgPlayerLoginResp)
    NetClient.AddMsgListener(M.MsgPlayerLoginFinishPush, LoginCtrl._OnMsgPlayerLoginFinishPush)
    NetClient.AddMsgListener(M.MsgAccountFailPush, LoginCtrl._OnMsgAccountFailPush)
    NetClient.AddMsgListener(M.MsgAccountLogoutPush, LoginCtrl._OnMsgAccountLogoutPush)
end

-- ==================== 外部业务方法 ====================

--- 结束登录加载状态并通知登录界面恢复交互
function LoginCtrl.FinishLoading()
    -- 1. 清除加载标记并隐藏全局等待遮罩
    LoginModel.loading = false
    WaitingManager.Hide()

    -- 2. 广播登录状态变更事件以恢复按钮交互
    EventBus.Emit(EventConst.LoginStateChangedEvent)
end

--- 切换顶层主页面（login / lobby / room）
function LoginCtrl.SwitchScreen(target)
    -- 1. 记录目标页面并关闭全部已有窗口
    LoginModel.screen = target
    UIManager.HideAllWindow()

    -- 2. 按目标路由打开对应主界面
    if target == ScreenConst.Login then
        UIManager.ShowWindow(UIWindowConst.LoginUI)
    elseif target == ScreenConst.Lobby then
        UIManager.ShowWindow(UIWindowConst.LobbyUI)
    elseif target == ScreenConst.Room then
        UIManager.ShowWindow(UIWindowConst.GomokuRoomUI)
    end
end

--- 发起完整登录流程：HTTP 寻址 Portal -> 加密 WS 握手 -> 发送 AccountLoginReq
function LoginCtrl.Login(name, customPortal)
    -- 1. 校验账号名并规范化 Portal 地址（留空默认本机 20000 端口）
    local trimmed = FormatUtil.Trim(name)
    if trimmed == "" then
        ToastManager.Show("请输入账号名", "error")
        return
    end

    local portal = FormatUtil.Trim(customPortal)
    if portal == "" then
        portal = "http://127.0.0.1:20000"
    end
    portal = portal:gsub("/+$", "")

    -- 2. 持久化记住本次输入并展示握手遮罩
    LoginModel.SaveCredentials(trimmed, portal)

    local g = ConfigManager.Global()
    local sectorName = g and g.defaultSectorName or "1服"
    LoginModel.loading = true
    WaitingManager.Show("正在握手并进入 " .. sectorName .. "...")
    EventBus.Emit(EventConst.LoginStateChangedEvent)

    -- 3. 向 Portal GET /game 获取 Game WS 地址，握手成功后发起调试登录
    CS.SimpleRustActor.HttpManager.Instance:Get(portal .. "/game", function(json)
        local wsUrl = Helper.ParsePortalGameWsUrl(json)
        if not wsUrl or wsUrl == "" then
            LoginCtrl.FinishLoading()
            ToastManager.Show("集群尚未就绪（Portal 未返回可用 Game 节点）", "error")
            return
        end

        NetClient.Connect(wsUrl, function()
            LoginApi.AccountLogin(trimmed, "")
        end)
    end, function(errMsg)
        LoginCtrl.FinishLoading()
        ToastManager.Show(errMsg or "请求 Portal 失败", "error")
    end)
end

--- 主动退出登录，断开连接并复位全模块会话状态
function LoginCtrl.Logout()
    -- 1. 断开长连接并广播全模块会话重置
    NetClient.Disconnect()
    EventBus.Emit(EventConst.SessionResetEvent)

    -- 2. 切回登录界面
    LoginCtrl.SwitchScreen(ScreenConst.Login)
end

-- ==================== 内部事件与网络消息回调 ====================

--- 处理底层断线事件：关闭遮罩、复位会话状态并退回登录页
function LoginCtrl._OnEventNetDisconnected(reason)
    -- 1. 结束登录加载状态并广播会话重置
    LoginCtrl.FinishLoading()
    EventBus.Emit(EventConst.SessionResetEvent)

    -- 2. 若当前不在登录页则切回登录页
    if LoginModel.screen ~= ScreenConst.Login then
        LoginCtrl.SwitchScreen(ScreenConst.Login)
    end

    -- 3. 弹出断线原因提示
    ToastManager.Show("连接已断开：" .. tostring(reason or ""), "error")
end

--- 处理账号登录响应：继续拉取区服列表
function LoginCtrl._OnMsgAccountLoginResp(_)
    -- 1. 账号校验通过后请求可用区服列表
    LoginApi.GetSectorList()
end

--- 处理区服列表响应：自动选取默认区服进入游戏
function LoginCtrl._OnMsgSectorListResp(resp)
    -- 1. 优先取服务端返回首区服，兜底读取 Luban 全局默认区服 ID
    local g = ConfigManager.Global()
    local sectors = resp.sectors or {}
    local sectorId = (sectors[1] and sectors[1].sectorId) or (g and g.defaultSectorId or 1)

    -- 2. 上行角色选服登录请求
    LoginApi.PlayerLogin(sectorId)
end

--- 处理角色登录响应：校验错误码、写入玩家档案与逻辑时钟
function LoginCtrl._OnMsgPlayerLoginResp(resp)
    -- 1. 业务失败时关闭遮罩并提示错误文本
    if resp.code ~= E.ErrOk then
        LoginCtrl.FinishLoading()
        ToastManager.Show(ErrorText.Get(resp.code), "error")
        return
    end

    -- 2. 同步玩家基础档案与服务端逻辑时间
    PlayerCtrl.UpdateBrief(resp.player)
    ClockCtrl.Sync(resp.serverTime)
end

--- 处理角色登录完成推送：按是否在对局中决定进入房间重连或进入大厅
function LoginCtrl._OnMsgPlayerLoginFinishPush(push)
    -- 1. 关闭登录遮罩
    LoginCtrl.FinishLoading()

    -- 2. 存在未结束对局时通知五子棋模块恢复房间，否则进入游戏大厅
    if push.inRoom and push.roomId and push.roomId > 0 then
        EventBus.Emit(EventConst.LoginEnterRoomEvent, push.roomId)
        ToastManager.Show("检测到未结束五子棋对局，已自动重连恢复棋盘", "ok")
    else
        LoginCtrl.SwitchScreen(ScreenConst.Lobby)
        ToastManager.Show("欢迎来到清风棋亭！", ToastKindConst.Ok)
    end
end

--- 处理账号登录失败推送（如跨服顶号占位冲突）：断开连接并提示
function LoginCtrl._OnMsgAccountFailPush(push)
    -- 1. 关闭加载态并展示失败说明
    LoginCtrl.FinishLoading()
    local msg = (push.message and push.message ~= "" and push.message) or ErrorText.Get(push.code)
    ToastManager.Show(msg, "error")

    -- 2. 主动断开当前临时连接
    NetClient.Disconnect()
end

--- 处理账号登出或被顶号互踢推送：清理会话并返回登录页
function LoginCtrl._OnMsgAccountLogoutPush(push)
    -- 1. 关闭加载态、断开网络连接并重置业务会话
    LoginCtrl.FinishLoading()
    NetClient.Disconnect()
    EventBus.Emit(EventConst.SessionResetEvent)

    -- 2. 返回登录页并展示登出原因
    LoginCtrl.SwitchScreen(ScreenConst.Login)
    local msg = (push.message and push.message ~= "" and push.message) or "账号已登出"
    ToastManager.Show(msg, "error")
end

return LoginCtrl
