--[[
 功能：清风棋亭游戏大厅视图（隶属 Modules/Lobby/ui），生命周期前置、内部方法均以 _ 开头。
--]]
local Class = require("Core.Class")
local BaseUI = require("Core.BaseUI")
local EventConst = require("Constant.EventConst")
local FormatUtil = require("Core.FormatUtil")
local ConfigManager = require("Config.ConfigManager")
local ProtoDefs = require("Proto.ProtoDefs")

local PlayerModel = require("Modules.Player.model.PlayerModel")
local ClockModel = require("Modules.Clock.model.ClockModel")
local LobbyModel = require("Modules.Lobby.model.LobbyModel")
local LoginCtrl = require("Modules.Login.ctrl.LoginCtrl")
local LobbyCtrl = require("Modules.Lobby.ctrl.LobbyCtrl")
local ShopCtrl = require("Modules.Shop.ctrl.ShopCtrl")
local RankCtrl = require("Modules.Rank.ctrl.RankCtrl")
local ReplayCtrl = require("Modules.Replay.ctrl.ReplayCtrl")

local LobbyUI = Class("LobbyUI", BaseUI)

-- ==================== 生命周期函数 ====================

--- 初始化大厅控件、Luban 规则文案、按钮回调与事件监听
function LobbyUI:OnInit()
    -- 1. 从 UIReferenceCollector 绑定全部控件引用
    self._sectorText = self:GetText("SectorText")
    self._clockText = self:GetText("ClockText")
    self._nicknameText = self:GetText("NicknameText")
    self._beansText = self:GetText("BeansText")
    self._scoreText = self:GetText("ScoreText")
    self._statsText = self:GetText("StatsText")
    self._logoutBtn = self:GetButton("LogoutBtn")

    self._heroDescText = self:GetText("HeroDescText")
    self._startMatchBtn = self:GetButton("StartMatchBtn")
    self._startMatchBtnText = self:GetText("StartMatchBtnText")
    self._matchingBoxGo = self:GetGameObject("MatchingBox")
    self._queueText = self:GetText("QueueText")
    self._cancelMatchBtn = self:GetButton("CancelMatchBtn")

    self._shopCardBtn = self:GetButton("ShopCardBtn")
    self._shopCardSub = self:GetText("ShopCardSubText")
    self._rankCardBtn = self:GetButton("RankCardBtn")
    self._replayCardBtn = self:GetButton("ReplayCardBtn")
    self._replayCardTitle = self:GetText("ReplayCardTitleText")
    self._replayCardSub = self:GetText("ReplayCardSubText")

    -- 2. 按 Luban 配置表渲染静态规则说明文案
    self:_ApplyStaticConfigTexts()

    -- 3. 绑定全部按钮点击成员方法（_OnXxxClick）
    self:AddClickListener(self._logoutBtn, self._OnLogoutClick)
    self:AddClickListener(self._startMatchBtn, self._OnStartMatchClick)
    self:AddClickListener(self._cancelMatchBtn, self._OnCancelMatchClick)
    self:AddClickListener(self._shopCardBtn, self._OnOpenShopClick)
    self:AddClickListener(self._rankCardBtn, self._OnOpenRankClick)
    self:AddClickListener(self._replayCardBtn, self._OnOpenReplayClick)

    -- 4. 注册内部领域事件成员方法（_OnEventXxx）
    self:AddEventListener(EventConst.PlayerUpdatedEvent, self._OnEventPlayerUpdated)
    self:AddEventListener(EventConst.ClockUpdatedEvent, self._OnEventClockUpdated)
    self:AddEventListener(EventConst.MatchUpdatedEvent, self._OnEventMatchUpdated)
end

--- 界面显示时全量刷新玩家资产、时钟与匹配态
function LobbyUI:OnShow()
    -- 1. 刷新顶部玩家档案与资产显示
    self:_RefreshPlayer()

    -- 2. 刷新分布式逻辑时钟显示
    self:_RefreshClock()

    -- 3. 刷新快速匹配按钮与排队状态框
    self:_RefreshMatch()
end

-- ==================== 内部事件与交互回调 ====================

--- 响应玩家档案更新事件
function LobbyUI:_OnEventPlayerUpdated()
    -- 1. 刷新顶栏玩家资产与战绩
    self:_RefreshPlayer()
end

--- 响应逻辑时钟更新事件
function LobbyUI:_OnEventClockUpdated()
    -- 1. 刷新顶栏逻辑时钟文本
    self:_RefreshClock()
end

--- 响应匹配队列状态变更事件
function LobbyUI:_OnEventMatchUpdated()
    -- 1. 刷新快速匹配区显隐与队列人数
    self:_RefreshMatch()
end

--- 响应退出登录按钮点击
function LobbyUI:_OnLogoutClick()
    -- 1. 委托登录控制器执行登出并切回登录页
    LoginCtrl.Logout()
end

--- 响应开始快速匹配按钮点击
function LobbyUI:_OnStartMatchClick()
    -- 1. 委托大厅控制器发起匹配请求
    LobbyCtrl.StartMatch()
end

--- 响应取消匹配按钮点击
function LobbyUI:_OnCancelMatchClick()
    -- 1. 委托大厅控制器发起取消匹配请求
    LobbyCtrl.CancelMatch()
end

--- 响应商城入口卡片点击
function LobbyUI:_OnOpenShopClick()
    -- 1. 打开棋亭商城弹窗并拉取货架
    ShopCtrl.Open()
end

--- 响应排行榜入口卡片点击
function LobbyUI:_OnOpenRankClick()
    -- 1. 打开全服排行榜弹窗并默认查询积分榜
    RankCtrl.Open(ProtoDefs.RankType.RankScore)
end

--- 响应棋谱回放入口卡片点击
function LobbyUI:_OnOpenReplayClick()
    -- 1. 打开历史棋谱回放弹窗并拉取列表
    ReplayCtrl.OpenList()
end

-- ==================== 内部视图渲染方法 ====================

--- 从 Luban GlobalConfig / ShopConfig 填充全部大厅说明文案
function LobbyUI:_ApplyStaticConfigTexts()
    -- 1. 读取全局规则与免费领豆档配置
    local g = ConfigManager.Global()
    local bSize = g and g.boardSize or 15
    local fee = g and g.matchEntryFee or 50
    local winStr = FormatUtil.FormatSignedInt(g and g.scoreWinDelta or 10)
    local loseStr = FormatUtil.FormatSignedInt(g and g.scoreLoseDelta or -10)
    local replayHours = g and g.replayRetentionHours or 72
    local sectorName = g and g.defaultSectorName or "1服"
    local freeBeans = ConfigManager.GetFreeShopBeans()

    -- 2. 写入顶栏区服、匹配介绍及功能入口卡片文案
    if self._sectorText then self._sectorText.text = sectorName end
    if self._heroDescText then
        self._heroDescText.text = string.format(
            "%d×%d 标准棋盘 · 随机黑白 · 黑棋先手无禁手 · 入场 %d 豆 · 胜 %s / 负 %s 积分 · %d 小时棋谱回放",
            bSize, bSize, fee, winStr, loseStr, replayHours
        )
    end
    if self._startMatchBtnText then
        self._startMatchBtnText.text = string.format("开始快速匹配（入场 %d 豆）", fee)
    end
    if self._shopCardSub then
        self._shopCardSub.text = string.format("每日免费领 %d 豆 · 模拟购豆", freeBeans)
    end
    if self._replayCardTitle then
        self._replayCardTitle.text = string.format("%d 小时棋谱回放", replayHours)
    end
    if self._replayCardSub then
        self._replayCardSub.text = string.format("复盘近 %d 逻辑小时终局对弈", replayHours)
    end
end

--- 刷新顶部栏玩家昵称、欢乐豆、积分与战绩
function LobbyUI:_RefreshPlayer()
    -- 1. 校验玩家档案已加载
    local p = PlayerModel.brief
    if not p then return end

    -- 2. 将昵称、欢乐豆、积分与胜负和战绩写入顶栏文本
    if self._nicknameText then self._nicknameText.text = tostring(p.nickname) end
    if self._beansText then self._beansText.text = tostring(p.beans) end
    if self._scoreText then self._scoreText.text = tostring(p.score) end
    if self._statsText then
        self._statsText.text = string.format("%d胜 %d负 %d和", p.wins, p.losses, p.draws)
    end
end

--- 刷新顶部栏分布式逻辑时钟显示
function LobbyUI:_RefreshClock()
    -- 1. 格式化并更新顶栏逻辑时钟文本
    if self._clockText then
        self._clockText.text = "逻辑时钟 " .. ClockModel.GetLogicalTimeText()
    end
end

--- 刷新快速匹配按钮与排队状态框显隐
function LobbyUI:_RefreshMatch()
    -- 1. 按当前是否匹配中切换开始按钮与排队面板显隐
    local isMatching = LobbyModel.matching == true
    if self._startMatchBtn then
        self._startMatchBtn.gameObject:SetActive(not isMatching)
    end
    if self._matchingBoxGo then
        self._matchingBoxGo:SetActive(isMatching)
    end

    -- 2. 更新当前队列人数文案
    if self._queueText then
        self._queueText.text = string.format("正在匹配棋友（队列人数：%d）...", LobbyModel.queueSize or 1)
    end
end

return LobbyUI
