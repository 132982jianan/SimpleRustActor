--[[
 功能：分布式逻辑时钟控制器，负责响应心跳校时与运维调时推送，并每秒驱动时钟刷新。
--]]
local EventBus = require("Core.EventBus")
local EventConst = require("Constant.EventConst")
local ToastManager = require("Core.ToastManager")
local NetClient = require("Net.NetClient")
local ProtoDefs = require("Proto.ProtoDefs")
local ClockModel = require("Modules.Clock.model.ClockModel")

local M = ProtoDefs.MsgId
local ClockCtrl = {}

local _tickAcc = 0

-- ==================== 生命周期函数 ====================

--- 初始化时钟状态并注册全部网络消息处理器
function ClockCtrl.Init()
    -- 1. 复位逻辑时钟状态与秒级累加器
    ClockModel.Reset()
    _tickAcc = 0

    -- 2. 注册服务端网络消息处理器（_OnMsgXxx）
    NetClient.AddMsgListener(M.MsgHeartBeatResp, ClockCtrl._OnMsgHeartBeatResp)
    NetClient.AddMsgListener(M.MsgGameTimeSyncPush, ClockCtrl._OnMsgGameTimeSyncPush)
end

--- 每帧累计耗时，满 1 秒推进一次逻辑时钟展示
function ClockCtrl.Tick(dt)
    -- 1. 累计帧间隔，未满 1 秒直接返回
    _tickAcc = _tickAcc + dt
    if _tickAcc < 1.0 then return end

    -- 2. 刷新当前逻辑时间戳并通知大厅时钟展示
    _tickAcc = _tickAcc - 1.0
    ClockModel.RefreshNow()
    EventBus.Emit(EventConst.ClockUpdatedEvent)
end

-- ==================== 外部业务方法 ====================

--- 同步服务端逻辑时间戳并广播时钟刷新事件
function ClockCtrl.Sync(serverMs)
    -- 1. 更新时钟模型偏移量，成功时通知 UI 刷新
    if ClockModel.SyncServerTime(serverMs) then
        EventBus.Emit(EventConst.ClockUpdatedEvent)
    end
end

-- ==================== 内部网络消息回调（_OnMsgXxx） ====================

--- 处理心跳响应消息：同步服务端逻辑时间戳
function ClockCtrl._OnMsgHeartBeatResp(resp)
    -- 1. 使用心跳返回的服务端时间戳校准本地逻辑时钟
    ClockCtrl.Sync(resp.serverTime)
end

--- 处理 GM 调时同步推送：立即校时并弹出提示
function ClockCtrl._OnMsgGameTimeSyncPush(push)
    -- 1. 立即同步逻辑时钟偏移
    ClockCtrl.Sync(push.serverTime)

    -- 2. 弹出时钟同步提示
    ToastManager.Show("服务端逻辑时钟已同步更新", "info")
end

return ClockCtrl
