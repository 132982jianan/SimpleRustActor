--[[
 功能：大厅与快速匹配控制器，负责管理大厅视图、发起匹配预扣豆、取消匹配退豆及匹配成功分发。
--]]
local EventBus = require("Core.EventBus")
local EventConst = require("Constant.EventConst")
local ToastManager = require("Core.ToastManager")
local NetClient = require("Net.NetClient")
local ErrorText = require("Net.ErrorText")
local ProtoDefs = require("Proto.ProtoDefs")

local LobbyModel = require("Modules.Lobby.model.LobbyModel")
local LobbyApi = require("Modules.Lobby.api.LobbyApi")
local PlayerCtrl = require("Modules.Player.ctrl.PlayerCtrl")

local M = ProtoDefs.MsgId
local E = ProtoDefs.ErrorCode

local LobbyCtrl = {}

-- ==================== 生命周期函数 ====================

--- 初始化大厅模块：注册 UI、内部事件与网络消息处理器
function LobbyCtrl.Init()
    -- 1. 复位大厅匹配状态
    LobbyModel.Reset()

    -- 2. 注册内部领域事件监听（_OnEventXxx）
    EventBus.On(EventConst.SessionResetEvent, LobbyCtrl._OnEventSessionReset)

    -- 3. 注册服务端网络消息处理器（_OnMsgXxx）
    NetClient.AddMsgListener(M.MsgGomokuMatchStartResp, LobbyCtrl._OnMsgMatchStartResp)
    NetClient.AddMsgListener(M.MsgGomokuMatchCancelResp, LobbyCtrl._OnMsgMatchCancelResp)
    NetClient.AddMsgListener(M.MsgGomokuMatchSuccessPush, LobbyCtrl._OnMsgMatchSuccessPush)
end

-- ==================== 外部业务方法 ====================

--- 发起五子棋快速匹配请求
function LobbyCtrl.StartMatch()
    -- 1. 委托上行接口发送开始匹配请求
    LobbyApi.StartMatch()
end

--- 发起取消匹配并退豆请求
function LobbyCtrl.CancelMatch()
    -- 1. 委托上行接口发送取消匹配请求
    LobbyApi.CancelMatch()
end

-- ==================== 内部事件与网络消息回调 ====================

--- 处理内部会话重置事件：复位匹配排队状态
function LobbyCtrl._OnEventSessionReset()
    -- 1. 清空大厅匹配队列模型状态
    LobbyModel.Reset()
end

--- 处理开始匹配响应：更新排队状态、实时扣减预扣欢乐豆
function LobbyCtrl._OnMsgMatchStartResp(resp)
    -- 1. 成功入队则更新队列人数与剩余欢乐豆
    if resp.code == E.ErrOk then
        LobbyModel.matching = true
        LobbyModel.queueSize = resp.queueSize or 1
        PlayerCtrl.UpdateBeans(resp.remainBeans)
        EventBus.Emit(EventConst.MatchUpdatedEvent)
        ToastManager.Show("已加入五子棋匹配队列，等待对手...", "info")
        return
    end

    -- 2. 入队失败则复位状态并展示错误原因
    LobbyModel.matching = false
    EventBus.Emit(EventConst.MatchUpdatedEvent)
    ToastManager.Show(ErrorText.Get(resp.code), "error")
end

--- 处理取消匹配响应：退出排队并刷新全额退还后的欢乐豆余额
function LobbyCtrl._OnMsgMatchCancelResp(resp)
    -- 1. 退出匹配状态
    LobbyModel.matching = false

    -- 2. 按结果刷新退豆余额或提示错误
    if resp.code == E.ErrOk then
        PlayerCtrl.UpdateBeans(resp.remainBeans)
        ToastManager.Show("已取消匹配，入场豆已全额退还", "ok")
    else
        ToastManager.Show(ErrorText.Get(resp.code), "error")
    end

    -- 3. 通知大厅刷新匹配按钮区
    EventBus.Emit(EventConst.MatchUpdatedEvent)
end

--- 处理匹配成功推送：结束排队并广播事件交由五子棋模块进入房间
function LobbyCtrl._OnMsgMatchSuccessPush(push)
    -- 1. 清除匹配排队态并广播匹配成功事件
    LobbyModel.matching = false
    EventBus.Emit(EventConst.MatchSuccessEvent, push)

    -- 2. 弹出对手信息提示
    ToastManager.Show("匹配成功！对手：" .. tostring(push.opponentName or "棋手"), "ok")
end

return LobbyCtrl
