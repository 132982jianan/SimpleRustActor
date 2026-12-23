--[[
 功能：玩家档案与资产控制器，负责同步玩家主档、豆子/积分变更以及跨逻辑业务日刷新通知。
--]]
local EventBus = require("Core.EventBus")
local EventConst = require("Constant.EventConst")
local ToastManager = require("Core.ToastManager")
local NetClient = require("Net.NetClient")
local ProtoDefs = require("Proto.ProtoDefs")
local PlayerModel = require("Modules.Player.model.PlayerModel")
local ClockCtrl = require("Modules.Clock.ctrl.ClockCtrl")

local M = ProtoDefs.MsgId
local PlayerCtrl = {}

-- ==================== 生命周期函数 ====================

--- 初始化玩家模块并注册内部事件与网络消息处理器
function PlayerCtrl.Init()
    -- 1. 复位玩家档案数据
    PlayerModel.Reset()

    -- 2. 注册内部领域事件监听（_OnEventXxx）
    EventBus.On(EventConst.SessionResetEvent, PlayerCtrl._OnEventSessionReset)

    -- 3. 注册服务端网络消息处理器（_OnMsgXxx）
    NetClient.AddMsgListener(M.MsgPlayerInfoPush, PlayerCtrl._OnMsgPlayerInfoPush)
    NetClient.AddMsgListener(M.MsgPlayerDayChangedPush, PlayerCtrl._OnMsgPlayerDayChangedPush)
end

-- ==================== 外部业务方法 ====================

--- 覆盖更新玩家档案摘要并通知订阅视图刷新
function PlayerCtrl.UpdateBrief(protoBrief)
    PlayerModel.SetBrief(protoBrief)
    EventBus.Emit(EventConst.PlayerUpdatedEvent)
end

--- 增量更新玩家欢乐豆余额并通知订阅视图刷新
function PlayerCtrl.UpdateBeans(beans)
    PlayerModel.SetBeans(beans)
    EventBus.Emit(EventConst.PlayerUpdatedEvent)
end

-- ==================== 内部事件与网络消息回调 ====================

--- 处理内部会话重置事件：清空当前登录玩家档案
function PlayerCtrl._OnEventSessionReset()
    PlayerModel.Reset()
end

--- 处理玩家信息变动推送：更新内存档案并广播刷新
function PlayerCtrl._OnMsgPlayerInfoPush(push)
    if push.player then
        PlayerCtrl.UpdateBrief(push.player)
    end
end

--- 处理业务日期变化推送：校时、刷新玩家档案并提示商城额度重置
function PlayerCtrl._OnMsgPlayerDayChangedPush(push)
    -- 1. 同步新业务日逻辑时间戳
    ClockCtrl.Sync(push.serverTime)

    -- 2. 更新最新玩家档案摘要
    if push.player then
        PlayerCtrl.UpdateBrief(push.player)
    end

    -- 3. 提示玩家已跨入新逻辑业务日
    ToastManager.Show("已跨入新的逻辑业务日，每日商城额度已刷新", "info")
end

return PlayerCtrl
