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
    self:_RefreshPlayer()
    self:_RefreshClock()
    self:_RefreshMatch()
end

-- ==================== 内部事件与交互回调 ====================

function LobbyUI:_OnEventPlayerUpdated() self:_RefreshPlayer() end
function LobbyUI:_OnEventClockUpdated() self:_RefreshClock() end
function LobbyUI:_OnEventMatchUpdated() self:_RefreshMatch() end

function LobbyUI:_OnLogoutClick() LoginCtrl.Logout() end
function LobbyUI:_OnStartMatchClick() LobbyCtrl.StartMatch() end
function LobbyUI:_OnCancelMatchClick() LobbyCtrl.CancelMatch() end
function LobbyUI:_OnOpenShopClick() ShopCtrl.Open() end
function LobbyUI:_OnOpenRankClick() RankCtrl.Open(ProtoDefs.RankType.RankScore) end
function LobbyUI:_OnOpenReplayClick() ReplayCtrl.OpenList() end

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
    local p = PlayerModel.brief
    if not p then return end
    if self._nicknameText then self._nicknameText.text = tostring(p.nickname) end
    if self._beansText then self._beansText.text = tostring(p.beans) end
    if self._scoreText then self._scoreText.text = tostring(p.score) end
    if self._statsText then
        self._statsText.text = string.format("%d胜 %d负 %d和", p.wins, p.losses, p.draws)
    end
end

--- 刷新顶部栏分布式逻辑时钟显示
function LobbyUI:_RefreshClock()
    if self._clockText then
        self._clockText.text = "逻辑时钟 " .. ClockModel.GetLogicalTimeText()
    end
end

--- 刷新快速匹配按钮与排队状态框显隐
function LobbyUI:_RefreshMatch()
    local isMatching = LobbyModel.matching == true
    if self._startMatchBtn then
        self._startMatchBtn.gameObject:SetActive(not isMatching)
    end
    if self._matchingBoxGo then
        self._matchingBoxGo:SetActive(isMatching)
    end
    if self._queueText then
        self._queueText.text = string.format("正在匹配棋友（队列人数：%d）...", LobbyModel.queueSize or 1)
    end
end

return LobbyUI
