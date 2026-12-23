--[[
 功能：72 逻辑小时五子棋棋谱回放弹窗视图（隶属 Modules/Replay/ui），生命周期前置、内部方法均以 _ 开头。
--]]
local Class = require("Core.Class")
local BaseUI = require("Core.BaseUI")
local EventConst = require("Constant.EventConst")
local UIWindowConst = require("Constant.UIWindowConst")
local FormatUtil = require("Core.FormatUtil")
local UIManager = require("Core.UIManager")
local ConfigManager = require("Config.ConfigManager")
local ReplayModel = require("Modules.Replay.model.ReplayModel")
local ReplayCtrl = require("Modules.Replay.ctrl.ReplayCtrl")

local Helper = CS.SimpleRustActor.UIRuntimeHelper
local Color = CS.UnityEngine.Color
local Vector2 = CS.UnityEngine.Vector2
local GameObject = CS.UnityEngine.GameObject
local Image = CS.UnityEngine.UI.Image
local RectTransform = CS.UnityEngine.RectTransform

local ReplayModalUI = Class("ReplayModalUI", BaseUI)

-- ==================== 生命周期函数 ====================

--- 初始化棋谱回放弹窗控件、Luban 时长文案与控制按钮回调
function ReplayModalUI:OnInit()
    -- 1. 绑定左右两栏全部控件引用并隐藏列表项模板
    self._backdropBtn = self:GetButton("BackdropBtn")
    self._titleText = self:GetText("TitleText")
    self._closeBtn = self:GetButton("CloseBtn")

    self._listContent = self:GetTransform("ListContent")
    self._listTemplate = self:GetGameObject("ListTemplate")
    self._listEmptyText = self:GetText("ListEmptyText")

    self._placeholderText = self:GetText("PlaceholderText")
    self._viewerRootGo = self:GetGameObject("ViewerRoot")
    self._boardRawImg = self:GetRawImage("BoardTexture")
    self._stonesLayer = self:GetTransform("StonesLayer")
    self._statusText = self:GetText("StatusText")

    self._startBtn = self:GetButton("StartBtn")
    self._prevBtn = self:GetButton("PrevBtn")
    self._playBtn = self:GetButton("PlayBtn")
    self._playBtnText = self:GetText("PlayBtnText")
    self._nextBtn = self:GetButton("NextBtn")
    self._endBtn = self:GetButton("EndBtn")

    if self._listTemplate then self._listTemplate:SetActive(false) end

    -- 2. 按 Luban 配置填充保留逻辑小时数文案并预生成黑白棋子 Sprite
    local g = ConfigManager.Global()
    local hours = g and g.replayRetentionHours or 72
    if self._titleText then
        self._titleText.text = string.format("%d 逻辑小时五子棋棋谱回放", hours)
    end
    if self._listEmptyText then
        self._listEmptyText.text = string.format("近 %d 逻辑小时暂无终局棋谱", hours)
    end

    self._blackSprite = Helper.CreateCircleSprite(64, "#18181B", "#000000", 2.0)
    self._whiteSprite = Helper.CreateCircleSprite(64, "#F8FAFC", "#94A3B8", 2.2)

    self._cursor = 0
    self._playing = false
    self._playTimer = 0
    self._builtBoardSize = 0
    self._stoneImages = {}

    -- 3. 绑定全部回放控制与关闭按钮成员方法（_OnXxxClick）
    self:AddClickListener(self._backdropBtn, self._OnCloseClick)
    self:AddClickListener(self._closeBtn, self._OnCloseClick)
    self:AddClickListener(self._startBtn, self._OnStartStepClick)
    self:AddClickListener(self._prevBtn, self._OnPrevStepClick)
    self:AddClickListener(self._playBtn, self._OnTogglePlayClick)
    self:AddClickListener(self._nextBtn, self._OnNextStepClick)
    self:AddClickListener(self._endBtn, self._OnEndStepClick)

    -- 4. 注册棋谱列表与详情到达事件成员方法（_OnEventXxx）
    self:AddEventListener(EventConst.ReplayListUpdatedEvent, self._OnEventReplayListUpdated)
    self:AddEventListener(EventConst.ReplayActionsUpdatedEvent, self._OnEventReplayActionsUpdated)
end

--- 界面显示时停止自动播放并刷新棋谱列表与复盘棋盘
function ReplayModalUI:OnShow()
    -- 1. 停止残留的自动播放状态
    self:_StopPlay()

    -- 2. 刷新左侧历史列表与右侧复盘棋盘
    self:_RefreshList()
    self:_RefreshBoard()
end

--- 每帧推进自动播放计时器
function ReplayModalUI:OnUpdate(dt)
    -- 1. 非自动播放状态直接跳过
    if not self._playing then return end

    -- 2. 每满 0.6 秒推进一手直至终局停止
    self._playTimer = self._playTimer + dt
    if self._playTimer >= 0.6 then
        self._playTimer = self._playTimer - 0.6
        local total = #(ReplayModel.currentActions or {})
        if self._cursor < total then
            self._cursor = self._cursor + 1
            self:_RefreshBoard()
        else
            self:_StopPlay()
        end
    end
end

--- 销毁时停止播放定时器并清理基类监听
function ReplayModalUI:OnDestroy()
    -- 1. 停止自动播放计时状态
    self:_StopPlay()

    -- 2. 调用基类释放按钮与事件订阅
    BaseUI.OnDestroy(self)
end

-- ==================== 内部事件与交互回调 ====================

--- 响应关闭按钮或遮罩点击
function ReplayModalUI:_OnCloseClick()
    -- 1. 关闭棋谱回放弹窗
    UIManager.HideWindow(UIWindowConst.ReplayModalUI)
end

--- 响应历史棋谱列表更新事件
function ReplayModalUI:_OnEventReplayListUpdated()
    -- 1. 重绘左侧历史终局棋谱列表
    self:_RefreshList()
end

--- 响应单局回放动作到达事件
function ReplayModalUI:_OnEventReplayActionsUpdated()
    -- 1. 停止自动播放并将游标定位至终局最后一手
    self:_StopPlay()
    self._cursor = #(ReplayModel.currentActions or {})

    -- 2. 刷新左侧选中高亮与右侧复盘棋盘
    self:_RefreshList()
    self:_RefreshBoard()
end

--- 响应左侧某条历史棋谱项点击
function ReplayModalUI:_OnSelectReplayClick(replayId)
    -- 1. 委托控制器按 replayId 拉取对应棋谱动作
    ReplayCtrl.LoadReplay(replayId)
end

--- 响应跳至开局起点按钮点击
function ReplayModalUI:_OnStartStepClick()
    -- 1. 停止自动播放并将步数游标归零
    self:_StopPlay()
    self._cursor = 0

    -- 2. 刷新复盘棋盘局面
    self:_RefreshBoard()
end

--- 响应退回一手按钮点击
function ReplayModalUI:_OnPrevStepClick()
    -- 1. 停止自动播放并将步数游标递减（下限为 0）
    self:_StopPlay()
    self._cursor = math.max(0, self._cursor - 1)

    -- 2. 刷新复盘棋盘局面
    self:_RefreshBoard()
end

--- 响应前进一手按钮点击
function ReplayModalUI:_OnNextStepClick()
    -- 1. 停止自动播放并将步数游标递增（上限为总手数）
    self:_StopPlay()
    self._cursor = math.min(#(ReplayModel.currentActions or {}), self._cursor + 1)

    -- 2. 刷新复盘棋盘局面
    self:_RefreshBoard()
end

--- 响应跳至终局末尾按钮点击
function ReplayModalUI:_OnEndStepClick()
    -- 1. 停止自动播放并将步数游标定位到总手数
    self:_StopPlay()
    self._cursor = #(ReplayModel.currentActions or {})

    -- 2. 刷新复盘棋盘局面
    self:_RefreshBoard()
end

--- 切换自动播放/暂停状态
function ReplayModalUI:_OnTogglePlayClick()
    -- 1. 正在播放时切换为暂停
    if self._playing then
        self:_StopPlay()
        return
    end

    -- 2. 若已停在终局则自动回到起点后开始 0.6 秒步进播放
    local total = #(ReplayModel.currentActions or {})
    if total == 0 then return end
    if self._cursor >= total then
        self._cursor = 0
    end
    self._playing = true
    self._playTimer = 0
    if self._playBtnText then
        self._playBtnText.text = "暂停"
    end
    self:_RefreshBoard()
end

-- ==================== 内部视图渲染方法 ====================

--- 停止自动播放并恢复按钮文案
function ReplayModalUI:_StopPlay()
    -- 1. 清除播放标志与步进计时器
    self._playing = false
    self._playTimer = 0

    -- 2. 还原播放按钮默认文案
    if self._playBtnText then
        self._playBtnText.text = "自动播放"
    end
end

--- 按棋谱棋盘边长懒创建静态回放棋子图层
function ReplayModalUI:_EnsureReplayGrid(size)
    -- 1. 边长一致时直接复用现有棋子图层
    if self._builtBoardSize == size and #self._stoneImages == size * size then
        return
    end
    self._builtBoardSize = size

    -- 2. 绘制木纹网格底图并生成 boardSize × boardSize 棋子节点
    if self._boardRawImg then
        self._boardRawImg.texture = Helper.CreateGobanTexture(size, 600)
    end
    if self._stonesLayer then
        self:ClearDynamicChildren(self._stonesLayer, "__NONE__")
    end
    self._stoneImages = {}

    local layerRect = self._stonesLayer:GetComponent(typeof(RectTransform))
    local boardPx = layerRect.rect.width
    if boardPx < 100 then boardPx = 392 end
    local margin = boardPx * 0.05
    local span = boardPx - margin * 2.0
    local step = span / (size - 1)
    local stoneSize = step * 0.84

    for y = 0, size - 1 do
        for x = 0, size - 1 do
            local idx = y * size + x + 1
            local px = -boardPx * 0.5 + margin + x * step
            local py = boardPx * 0.5 - (margin + y * step)

            local stoneGo = GameObject(string.format("RStone_%d_%d", x, y))
            stoneGo.transform:SetParent(self._stonesLayer, false)
            local rt = stoneGo:AddComponent(typeof(RectTransform))
            rt.anchorMin = Vector2(0.5, 0.5)
            rt.anchorMax = Vector2(0.5, 0.5)
            rt.sizeDelta = Vector2(stoneSize, stoneSize)
            rt.anchoredPosition = Vector2(px, py)

            local img = stoneGo:AddComponent(typeof(Image))
            img.raycastTarget = false
            img.enabled = false
            self._stoneImages[idx] = img
        end
    end
end

--- 刷新左侧历史终局棋谱列表
function ReplayModalUI:_RefreshList()
    -- 1. 清空旧列表项并切换空提示显隐
    if not self._listContent or not self._listTemplate then return end
    self:ClearDynamicChildren(self._listContent, "ItemTemplate")

    local list = ReplayModel.list or {}
    if self._listEmptyText then
        self._listEmptyText.gameObject:SetActive(#list == 0)
    end

    -- 2. 克隆全部棋谱摘要并高亮当前选中项
    local selectedId = ReplayModel.currentSummary and ReplayModel.currentSummary.replayId or 0
    for i = 1, #list do
        local g = list[i]
        local itemGo = CS.UnityEngine.Object.Instantiate(self._listTemplate, self._listContent)
        itemGo.name = "ReplayItem_" .. tostring(g.replayId)
        itemGo:SetActive(true)

        local r = BaseUI.GetItemCollector(itemGo)
        if r then
            local bg = r:Get("Bg")
            local btn = r:Get("Btn")
            local titleTxt = r:Get("TitleText")
            local metaTxt = r:Get("MetaText")

            local selected = (g.replayId == selectedId)
            if bg then
                bg.color = selected and Color(0.32, 0.24, 0.11, 0.92) or Color(0.12, 0.16, 0.23, 0.85)
            end

            local names = {}
            for j = 1, #(g.players or {}) do
                local p = g.players[j]
                local icon = (p.color == 1) and "[黑]" or "[白]"
                names[#names + 1] = icon .. tostring(p.nickname)
            end
            if titleTxt then
                titleTxt.text = string.format("棋谱 #%s · %s", tostring(g.replayId), table.concat(names, " vs "))
            end
            if metaTxt then
                metaTxt.text = string.format("%d 手 · 终局 %s", g.moveCount or 0, Helper.FormatShanghaiTime(g.endedAt or 0, "MM/dd HH:mm"))
            end

            if btn then
                local rid = g.replayId
                btn.onClick:AddListener(function()
                    self:_OnSelectReplayClick(rid)
                end)
            end
        end
    end
end

--- 按当前步数游标重放棋盘局面与底部动作说明
function ReplayModalUI:_RefreshBoard()
    -- 1. 控制占位文案与复盘容器显隐
    local summary = ReplayModel.currentSummary
    local hasSummary = summary ~= nil
    if self._placeholderText then
        self._placeholderText.gameObject:SetActive(not hasSummary)
    end
    if self._viewerRootGo then
        self._viewerRootGo:SetActive(hasSummary)
    end
    if not hasSummary then return end

    -- 2. 从头重放至 cursor 步重建当前局面数组
    local gCfg = ConfigManager.Global()
    local bSize = summary.boardSize or (gCfg and gCfg.boardSize or 15)
    self:_EnsureReplayGrid(bSize)

    local board = {}
    for i = 1, bSize * bSize do board[i] = 0 end

    local actions = ReplayModel.currentActions or {}
    local limit = math.min(self._cursor, #actions)
    for i = 1, limit do
        local a = actions[i]
        if a.kind == 1 then
            local idx = a.y * bSize + a.x + 1
            board[idx] = a.color
        end
    end

    -- 3. 同步棋子显示与当前步骤文案
    for i = 1, bSize * bSize do
        local sImg = self._stoneImages[i]
        if sImg then
            if board[i] == 1 then
                sImg.sprite = self._blackSprite
                sImg.enabled = true
            elseif board[i] == 2 then
                sImg.sprite = self._whiteSprite
                sImg.enabled = true
            else
                sImg.enabled = false
            end
        end
    end

    if self._statusText then
        self._statusText.text = FormatUtil.FormatReplayAction(self._cursor, actions[self._cursor])
    end
end

return ReplayModalUI
