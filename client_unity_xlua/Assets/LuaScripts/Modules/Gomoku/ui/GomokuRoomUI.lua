--[[
 功能：五子棋对弈房间与房聊视图（隶属 Modules/Gomoku/ui），生命周期前置、内部方法均以 _ 开头。
--]]
local Class = require("Core.Class")
local BaseUI = require("Core.BaseUI")
local EventConst = require("Constant.EventConst")
local FormatUtil = require("Core.FormatUtil")
local ConfigManager = require("Config.ConfigManager")

local PlayerModel = require("Modules.Player.model.PlayerModel")
local GomokuModel = require("Modules.Gomoku.model.GomokuModel")
local GomokuCtrl = require("Modules.Gomoku.ctrl.GomokuCtrl")
local ChatModel = require("Modules.Chat.model.ChatModel")
local ChatCtrl = require("Modules.Chat.ctrl.ChatCtrl")

local Helper = CS.SimpleRustActor.UIRuntimeHelper
local Color = CS.UnityEngine.Color
local Vector2 = CS.UnityEngine.Vector2
local GameObject = CS.UnityEngine.GameObject
local Image = CS.UnityEngine.UI.Image
local Button = CS.UnityEngine.UI.Button
local RectTransform = CS.UnityEngine.RectTransform

local GomokuRoomUI = Class("GomokuRoomUI", BaseUI)

-- ==================== 生命周期函数 ====================

--- 初始化对局房间控件引用、棋子 Sprite、按钮回调与领域事件监听
function GomokuRoomUI:OnInit()
    -- 1. 从 UIReferenceCollector 绑定顶栏、座位卡、棋盘与房聊控件
    self._roomTitleText = self:GetText("RoomTitleText")
    self._turnBadgeImg = self:GetImage("TurnBadgeImg")
    self._turnText = self:GetText("TurnText")
    self._stepText = self:GetText("StepText")

    self._offerDrawBtn = self:GetButton("OfferDrawBtn")
    self._resignBtn = self:GetButton("ResignBtn")
    self._returnLobbyBtn = self:GetButton("ReturnLobbyBtn")

    self._seatCards = {
        {
            root = self:GetGameObject("Seat0Root"),
            bg = self:GetImage("Seat0Bg"),
            dot = self:GetImage("Seat0Dot"),
            name = self:GetText("Seat0Name"),
            meta = self:GetText("Seat0Meta"),
        },
        {
            root = self:GetGameObject("Seat1Root"),
            bg = self:GetImage("Seat1Bg"),
            dot = self:GetImage("Seat1Dot"),
            name = self:GetText("Seat1Name"),
            meta = self:GetText("Seat1Meta"),
        },
    }

    self._boardRawImg = self:GetRawImage("BoardTexture")
    self._cellsLayer = self:GetTransform("CellsLayer")

    self._chatHeaderText = self:GetText("ChatHeaderText")
    self._chatScroll = self:GetScrollRect("ChatScroll")
    self._chatContent = self:GetTransform("ChatContent")
    self._chatTemplate = self:GetGameObject("ChatItemTemplate")
    self._chatEmptyText = self:GetText("ChatEmptyText")
    self._chatInput = self:GetInput("ChatInput")
    self._sendChatBtn = self:GetButton("SendChatBtn")

    -- 2. 应用 Luban 聊天配置上限并预生成高清棋子/红点 Sprite
    if self._chatTemplate then
        self._chatTemplate:SetActive(false)
    end
    local g = ConfigManager.Global()
    if self._chatHeaderText then
        self._chatHeaderText.text = string.format("房间聊天（近 %d 条）", g and g.chatHistoryLimit or 50)
    end
    if self._chatInput then
        self._chatInput.characterLimit = g and g.chatMaxContentLen or 200
    end

    self._blackSprite = Helper.CreateCircleSprite(64, "#18181B", "#000000", 2.0)
    self._whiteSprite = Helper.CreateCircleSprite(64, "#F8FAFC", "#94A3B8", 2.2)
    self._redDotSprite = Helper.CreateCircleSprite(32, "#EF4444", "#B91C1C", 0.5)

    self._builtBoardSize = 0
    self._stoneImages = {}
    self._redDotGo = nil
    self._cellButtons = {}

    -- 3. 绑定按钮点击成员方法（_OnXxxClick）
    self:AddClickListener(self._offerDrawBtn, self._OnOfferDrawClick)
    self:AddClickListener(self._resignBtn, self._OnResignClick)
    self:AddClickListener(self._returnLobbyBtn, self._OnReturnLobbyClick)
    self:AddClickListener(self._sendChatBtn, self._OnSendChatClick)

    -- 4. 注册内部领域事件成员方法（_OnEventXxx）
    self:AddEventListener(EventConst.RoomUpdatedEvent, self._OnEventRoomUpdated)
    self:AddEventListener(EventConst.ChatUpdatedEvent, self._OnEventChatUpdated)
end

--- 界面显示时全量渲染房间棋盘与房聊历史
function GomokuRoomUI:OnShow()
    -- 1. 刷新房间顶栏、座位与棋盘状态
    self:_RefreshRoom()

    -- 2. 刷新房间聊天历史列表
    self:_RefreshChats()
end

--- 销毁时清理棋盘所有动态落子格按钮委托
function GomokuRoomUI:OnDestroy()
    -- 1. 移除 225 个棋盘落子格点击监听
    for i = 1, #self._cellButtons do
        local btn = self._cellButtons[i]
        if btn and not btn:Equals(nil) then
            btn.onClick:RemoveAllListeners()
        end
    end
    self._cellButtons = {}

    -- 2. 调用基类清理通用按钮与事件订阅
    BaseUI.OnDestroy(self)
end

-- ==================== 内部事件与交互回调 ====================

--- 响应房间状态变更事件
function GomokuRoomUI:_OnEventRoomUpdated()
    -- 1. 重绘房间顶栏、座位与棋盘
    self:_RefreshRoom()
end

--- 响应房聊消息更新事件
function GomokuRoomUI:_OnEventChatUpdated()
    -- 1. 重绘房间聊天列表并滚底
    self:_RefreshChats()
end

--- 响应求和按钮点击
function GomokuRoomUI:_OnOfferDrawClick()
    -- 1. 委托控制器发起求和请求
    GomokuCtrl.OfferDraw()
end

--- 响应认输按钮点击
function GomokuRoomUI:_OnResignClick()
    -- 1. 委托控制器发起认输请求
    GomokuCtrl.Resign()
end

--- 响应返回大厅按钮点击
function GomokuRoomUI:_OnReturnLobbyClick()
    -- 1. 委托控制器清理房间并返回大厅
    GomokuCtrl.ReturnLobby()
end

--- 响应棋盘指定坐标格点击
function GomokuRoomUI:_OnCellClick(x, y)
    -- 1. 委托控制器校验并上行落子坐标
    GomokuCtrl.PlaceStone(x, y)
end

--- 响应发送房聊按钮点击
function GomokuRoomUI:_OnSendChatClick()
    -- 1. 过滤空白输入
    if not self._chatInput then return end
    local text = FormatUtil.Trim(self._chatInput.text)
    if text == "" then return end

    -- 2. 提交聊天协议并清空输入框
    ChatCtrl.SendRoomChat(text)
    self._chatInput.text = ""
end

-- ==================== 内部视图渲染方法 ====================

--- 按棋盘边长懒创建 15×15 交互点击格、棋子图层与最新落子红点
function GomokuRoomUI:_EnsureBoardGrid(size)
    -- 1. 边长未变化且网格已就绪时直接复用
    if self._builtBoardSize == size and #self._stoneImages == size * size then
        return
    end
    self._builtBoardSize = size

    -- 2. 渲染木纹网格底图并清理旧落子格
    if self._boardRawImg then
        self._boardRawImg.texture = Helper.CreateGobanTexture(size, 600)
    end
    if self._cellsLayer then
        self:ClearDynamicChildren(self._cellsLayer, "__NONE__")
    end
    self._stoneImages = {}
    self._cellButtons = {}

    -- 3. 逐格生成透明命中区按钮与棋子 Image
    local layerRect = self._cellsLayer:GetComponent(typeof(RectTransform))
    local boardPx = layerRect.rect.width
    if boardPx < 100 then boardPx = 536 end
    local margin = boardPx * 0.05
    local span = boardPx - margin * 2.0
    local step = span / (size - 1)
    local hitSize = step * 0.94
    local stoneSize = step * 0.84

    for y = 0, size - 1 do
        for x = 0, size - 1 do
            local idx = y * size + x + 1
            local px = -boardPx * 0.5 + margin + x * step
            local py = boardPx * 0.5 - (margin + y * step)

            local cellGo = GameObject(string.format("Cell_%d_%d", x, y))
            cellGo.transform:SetParent(self._cellsLayer, false)
            local rt = cellGo:AddComponent(typeof(RectTransform))
            rt.anchorMin = Vector2(0.5, 0.5)
            rt.anchorMax = Vector2(0.5, 0.5)
            rt.sizeDelta = Vector2(hitSize, hitSize)
            rt.anchoredPosition = Vector2(px, py)

            local hitImg = cellGo:AddComponent(typeof(Image))
            hitImg.color = Color(0, 0, 0, 0)
            hitImg.raycastTarget = true

            local btn = cellGo:AddComponent(typeof(Button))
            btn.targetGraphic = hitImg
            btn.transition = CS.UnityEngine.UI.Selectable.Transition.None
            local cx, cy = x, y
            btn.onClick:AddListener(function()
                self:_OnCellClick(cx, cy)
            end)
            self._cellButtons[#self._cellButtons + 1] = btn

            local stoneGo = GameObject("Stone")
            stoneGo.transform:SetParent(cellGo.transform, false)
            local srt = stoneGo:AddComponent(typeof(RectTransform))
            srt.anchorMin = Vector2(0.5, 0.5)
            srt.anchorMax = Vector2(0.5, 0.5)
            srt.sizeDelta = Vector2(stoneSize, stoneSize)
            srt.anchoredPosition = Vector2(0, 0)

            local sImg = stoneGo:AddComponent(typeof(Image))
            sImg.raycastTarget = false
            sImg.enabled = false
            self._stoneImages[idx] = sImg
        end
    end

    -- 4. 创建顶层最新落子红点标识并缓存网格度量
    local dotGo = GameObject("LastMoveRedDot")
    dotGo.transform:SetParent(self._cellsLayer, false)
    local drt = dotGo:AddComponent(typeof(RectTransform))
    drt.anchorMin = Vector2(0.5, 0.5)
    drt.anchorMax = Vector2(0.5, 0.5)
    drt.sizeDelta = Vector2(step * 0.25, step * 0.25)
    local dImg = dotGo:AddComponent(typeof(Image))
    dImg.sprite = self._redDotSprite
    dImg.raycastTarget = false
    dotGo:SetActive(false)

    self._redDotGo = dotGo
    self._boardPx = boardPx
    self._margin = margin
    self._step = step
end

--- 刷新房间顶栏、双方座位状态、全量棋子与最新落子红点
function GomokuRoomUI:_RefreshRoom()
    -- 1. 刷新房间号、回合徽章、总手数与操作按钮交互态
    if self._roomTitleText then
        self._roomTitleText.text = "房间 #" .. tostring(GomokuModel.roomId or 0)
    end

    local isMyTurn = GomokuModel.IsMyTurn()
    local myColor = GomokuModel.GetMyColor()
    if self._turnText then
        if GomokuModel.finished then
            self._turnText.text = "对局已结束"
        elseif isMyTurn then
            self._turnText.text = "轮到你落子（" .. (myColor == 1 and "黑棋" or "白棋") .. "）"
        else
            self._turnText.text = "等待对手落子（" .. (GomokuModel.currentTurn == 1 and "黑棋" or "白棋") .. "）"
        end
    end
    if self._turnBadgeImg then
        self._turnBadgeImg.color = isMyTurn and Color(0.96, 0.62, 0.04, 0.28) or Color(1, 1, 1, 0.09)
    end
    if self._stepText then
        self._stepText.text = string.format("第 %d 手", GomokuModel.totalSteps or 0)
    end
    if self._offerDrawBtn then
        self._offerDrawBtn.interactable = (not GomokuModel.finished) and (GomokuModel.pendingDrawOfferBy == 0)
    end
    if self._resignBtn then
        self._resignBtn.interactable = not GomokuModel.finished
    end
    if self._returnLobbyBtn then
        self._returnLobbyBtn.gameObject:SetActive(GomokuModel.finished == true)
    end

    -- 2. 刷新双方执子座位卡与在线/离线标识
    local myId = PlayerModel.GetPlayerId()
    for i = 1, 2 do
        local card = self._seatCards[i]
        local seat = GomokuModel.seats[i]
        if card and card.root then
            if seat then
                card.root:SetActive(true)
                local isTurn = (not GomokuModel.finished) and (GomokuModel.currentTurn == seat.color)
                if card.bg then
                    card.bg.color = isTurn and Color(0.32, 0.24, 0.11, 0.95) or Color(0.12, 0.16, 0.23, 0.92)
                end
                if card.dot then
                    card.dot.sprite = (seat.color == 1) and self._blackSprite or self._whiteSprite
                end
                if card.name then
                    local meTag = (seat.playerId == myId) and " (我)" or ""
                    card.name.text = tostring(seat.nickname) .. meTag
                end
                if card.meta then
                    local statusText = seat.online and "<color=#34D399>在线</color>" or "<color=#F87171>离线等待重连</color>"
                    card.meta.text = string.format("积分 %d · %s", seat.score or 1000, statusText)
                end
            else
                card.root:SetActive(false)
            end
        end
    end

    -- 3. 刷新 15×15 全盘黑白棋子与最新落子红点
    local bSize = GomokuModel.boardSize or 15
    self:_EnsureBoardGrid(bSize)
    for y = 0, bSize - 1 do
        for x = 0, bSize - 1 do
            local idx = y * bSize + x + 1
            local stone = GomokuModel.board[idx] or 0
            local sImg = self._stoneImages[idx]
            if sImg then
                if stone == 1 then
                    sImg.sprite = self._blackSprite
                    sImg.enabled = true
                elseif stone == 2 then
                    sImg.sprite = self._whiteSprite
                    sImg.enabled = true
                else
                    sImg.enabled = false
                end
            end
        end
    end

    if self._redDotGo then
        local lm = GomokuModel.lastMove
        if lm then
            local px = -self._boardPx * 0.5 + self._margin + lm.x * self._step
            local py = self._boardPx * 0.5 - (self._margin + lm.y * self._step)
            self._redDotGo:GetComponent(typeof(RectTransform)).anchoredPosition = Vector2(px, py)
            self._redDotGo:SetActive(true)
        else
            self._redDotGo:SetActive(false)
        end
    end
end

--- 重建房间聊天列表并自动滚动到底部
function GomokuRoomUI:_RefreshChats()
    -- 1. 清空旧消息项并同步空状态文案
    if not self._chatContent or not self._chatTemplate then return end
    self:ClearDynamicChildren(self._chatContent, "ItemTemplate")

    local chats = ChatModel.messages or {}
    if self._chatEmptyText then
        self._chatEmptyText.gameObject:SetActive(#chats == 0)
    end

    -- 2. 按模板克隆全部聊天记录并通过子收集器填充文本
    for i = 1, #chats do
        local m = chats[i]
        local itemGo = CS.UnityEngine.Object.Instantiate(self._chatTemplate, self._chatContent)
        itemGo.name = "Chat_" .. tostring(i)
        itemGo:SetActive(true)
        local itemRefs = BaseUI.GetItemCollector(itemGo)
        local txt = itemRefs and itemRefs:Get("LineText")
        if txt then
            txt.text = string.format("<color=#FBBF24>%s:</color> %s", tostring(m.senderName), tostring(m.content))
        end
    end

    -- 3. 强制重建布局并置底滚动条
    if self._chatScroll then
        Helper.ScrollToBottom(self._chatScroll)
    end
end

return GomokuRoomUI
