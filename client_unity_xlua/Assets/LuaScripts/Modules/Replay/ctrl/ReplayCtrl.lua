--[[
 功能：72 逻辑小时五子棋棋谱回放控制器，负责拉取历史终局摘要列表与单局完整动作回放数据。
--]]
local EventBus = require("Core.EventBus")
local EventConst = require("Constant.EventConst")
local UIWindowConst = require("Constant.UIWindowConst")
local UIManager = require("Core.UIManager")
local ToastManager = require("Core.ToastManager")
local ConfigManager = require("Config.ConfigManager")
local NetClient = require("Net.NetClient")
local ErrorText = require("Net.ErrorText")
local ProtoDefs = require("Proto.ProtoDefs")

local ReplayModel = require("Modules.Replay.model.ReplayModel")
local ReplayApi = require("Modules.Replay.api.ReplayApi")

local M = ProtoDefs.MsgId
local E = ProtoDefs.ErrorCode

local ReplayCtrl = {}

-- ==================== 生命周期函数 ====================

--- 初始化棋谱回放模块：注册弹窗、内部事件与网络消息处理器
function ReplayCtrl.Init()
    -- 1. 复位回放数据
    ReplayModel.Reset()

    -- 2. 注册内部领域事件监听（_OnEventXxx）
    EventBus.On(EventConst.SessionResetEvent, ReplayCtrl._OnEventSessionReset)

    -- 3. 注册服务端网络消息处理器（_OnMsgXxx）
    NetClient.AddMsgListener(M.MsgGomokuReplayListResp, ReplayCtrl._OnMsgReplayListResp)
    NetClient.AddMsgListener(M.MsgGomokuReplayPlayResp, ReplayCtrl._OnMsgReplayPlayResp)
end

-- ==================== 外部业务方法 ====================

--- 打开棋谱回放弹窗并请求历史终局列表
function ReplayCtrl.OpenList()
    -- 1. 清空上次选中的棋谱并打开弹窗
    ReplayModel.currentSummary = nil
    ReplayModel.currentActions = {}
    UIManager.ShowModal(UIWindowConst.ReplayModalUI)

    -- 2. 上行历史列表查询请求
    ReplayApi.GetReplayList()
end

--- 按 replayId 拉取指定对局的完整逐手回放动作
function ReplayCtrl.LoadReplay(replayId)
    -- 1. 委托上行接口请求单局回放动作序列
    ReplayApi.PlayReplay(replayId)
end

-- ==================== 内部事件与网络消息回调 ====================

--- 处理内部会话重置事件：清空历史棋谱缓存
function ReplayCtrl._OnEventSessionReset()
    -- 1. 复位回放数据模型
    ReplayModel.Reset()
end

--- 处理历史棋谱列表响应：解析近 72 逻辑小时终局对局摘要
function ReplayCtrl._OnMsgReplayListResp(resp)
    -- 1. 校验错误码
    if resp.code ~= E.ErrOk then
        ToastManager.Show(ErrorText.Get(resp.code), "error")
        return
    end

    -- 2. 解析全部对局摘要并填充默认棋盘边长
    local gCfg = ConfigManager.Global()
    local list = {}
    local rawGames = resp.games or {}
    for i = 1, #rawGames do
        local g = rawGames[i]
        local players = {}
        for j = 1, #(g.players or {}) do
            local p = g.players[j]
            players[#players + 1] = {
                playerId = p.playerId or 0,
                nickname = p.nickname or "",
                color = p.color or 0,
            }
        end
        list[#list + 1] = {
            replayId = g.replayId or 0,
            endedAt = g.endedAt or 0,
            expiresAt = g.expiresAt or 0,
            players = players,
            winner = g.winner or 0,
            reason = g.reason or 0,
            moveCount = g.moveCount or 0,
            boardSize = (g.boardSize and g.boardSize > 0 and g.boardSize) or (gCfg and gCfg.boardSize or 15),
        }
    end

    -- 3. 写入模型并通知回放弹窗刷新左侧列表
    ReplayModel.list = list
    EventBus.Emit(EventConst.ReplayListUpdatedEvent)
end

--- 处理单个棋谱播放响应：定位摘要并写入全部回放动作序列
function ReplayCtrl._OnMsgReplayPlayResp(resp)
    -- 1. 校验错误码
    if resp.code ~= E.ErrOk then
        ToastManager.Show(ErrorText.Get(resp.code), "error")
        return
    end

    -- 2. 匹配左侧列表中对应的对局摘要
    local rid = resp.replayId or 0
    ReplayModel.currentSummary = nil
    for i = 1, #ReplayModel.list do
        if ReplayModel.list[i].replayId == rid then
            ReplayModel.currentSummary = ReplayModel.list[i]
            break
        end
    end

    -- 3. 解析动作序列并通知回放弹窗渲染复盘棋盘
    local actions = {}
    local rawActions = resp.actions or {}
    for i = 1, #rawActions do
        local a = rawActions[i]
        actions[#actions + 1] = {
            kind = a.kind or 0,
            color = a.color or 0,
            x = a.x or 0,
            y = a.y or 0,
        }
    end
    ReplayModel.currentActions = actions
    EventBus.Emit(EventConst.ReplayActionsUpdatedEvent)
end

return ReplayCtrl
