--[[
 功能：全服双维度排行榜控制器，负责按 Luban TbRankConfig 拉取竞技积分榜与欢乐豆榜。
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

local RankModel = require("Modules.Rank.model.RankModel")
local RankApi = require("Modules.Rank.api.RankApi")

local M = ProtoDefs.MsgId
local E = ProtoDefs.ErrorCode

local RankCtrl = {}

-- ==================== 生命周期函数 ====================

--- 初始化排行榜模块：注册弹窗、内部事件与网络消息处理器
function RankCtrl.Init()
    -- 1. 复位榜单数据
    RankModel.Reset()

    -- 2. 注册内部领域事件监听（_OnEventXxx）
    EventBus.On(EventConst.SessionResetEvent, RankCtrl._OnEventSessionReset)

    -- 3. 注册服务端网络消息处理器（_OnMsgXxx）
    NetClient.AddMsgListener(M.MsgRankListResp, RankCtrl._OnMsgRankListResp)
end

-- ==================== 外部业务方法 ====================

--- 打开排行榜弹窗并按 Luban 配置的 defaultLimit 拉取对应榜单
function RankCtrl.Open(rankType)
    -- 1. 切换当前榜型并打开排行榜弹窗
    rankType = rankType or ProtoDefs.RankType.RankScore
    RankModel.rankType = rankType
    UIManager.ShowModal(UIWindowConst.RankModalUI)

    -- 2. 从 Luban TbRankConfig 读取默认查询条数并请求榜单
    local cfg = ConfigManager.GetRank(rankType)
    local topN = cfg and cfg.defaultLimit or 50
    RankApi.GetRankList(topN, rankType)
end

-- ==================== 内部事件与网络消息回调 ====================

--- 处理内部会话重置事件：清空排行榜缓存
function RankCtrl._OnEventSessionReset()
    -- 1. 复位排行榜数据模型
    RankModel.Reset()
end

--- 处理排行榜列表响应：解析榜单条目与自身排名并通知视图刷新
function RankCtrl._OnMsgRankListResp(resp)
    -- 1. 校验错误码
    if resp.code ~= E.ErrOk then
        ToastManager.Show(ErrorText.Get(resp.code), "error")
        return
    end

    -- 2. 解析榜单条目并写入模型
    RankModel.rankType = resp.rankType or ProtoDefs.RankType.RankScore
    local entries = {}
    local raw = resp.entries or {}
    for i = 1, #raw do
        local e = raw[i]
        entries[#entries + 1] = {
            rank = e.rank or i,
            playerId = e.playerId or 0,
            nickname = e.nickname or "",
            score = e.score or 0,
        }
    end
    RankModel.entries = entries
    RankModel.myRank = resp.myRank or 0
    RankModel.myScore = resp.myScore or 0

    -- 3. 通知排行榜弹窗刷新列表
    EventBus.Emit(EventConst.RankUpdatedEvent)
end

return RankCtrl
