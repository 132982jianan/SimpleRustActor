--[[
 功能：五子棋终局结算弹窗视图（隶属 Modules/Gomoku/ui），生命周期前置、内部方法均以 _ 开头。
--]]
local Class = require("Core.Class")
local BaseUI = require("Core.BaseUI")
local FormatUtil = require("Core.FormatUtil")
local GomokuModel = require("Modules.Gomoku.model.GomokuModel")
local GomokuCtrl = require("Modules.Gomoku.ctrl.GomokuCtrl")

local GameOverModalUI = Class("GameOverModalUI", BaseUI)

-- ==================== 生命周期函数 ====================

--- 初始化结算弹窗控件与返回大厅按钮
function GameOverModalUI:OnInit()
    -- 1. 绑定控件引用并隐藏模板行
    self._titleText = self:GetText("TitleText")
    self._reasonText = self:GetText("ReasonText")
    self._tableBody = self:GetTransform("TableBody")
    self._rowTemplate = self:GetGameObject("RowTemplate")
    self._returnLobbyBtn = self:GetButton("ReturnLobbyBtn")

    if self._rowTemplate then
        self._rowTemplate:SetActive(false)
    end

    -- 2. 绑定返回大厅成员方法（_OnXxxClick）
    self:AddClickListener(self._returnLobbyBtn, self._OnReturnLobbyClick)
end

--- 按当前结算数据渲染胜负结果与双方结算明细表
function GameOverModalUI:OnShow()
    -- 1. 触发结算结果与明细行全量渲染
    self:_RefreshResult()
end

-- ==================== 内部交互回调与渲染方法 ====================

--- 响应返回大厅按钮点击
function GameOverModalUI:_OnReturnLobbyClick()
    -- 1. 委托控制器清理房间并返回大厅
    GomokuCtrl.ReturnLobby()
end

--- 渲染胜负标题、终局原因与双方结算行
function GameOverModalUI:_RefreshResult()
    -- 1. 校验结算数据并展示胜负标题与终局原因
    local over = GomokuModel.gameOver
    if not over then return end

    local myColor = GomokuModel.GetMyColor()
    if self._titleText then
        if over.winnerColor == 0 then
            self._titleText.text = "本局和棋"
        elseif over.winnerColor == myColor then
            self._titleText.text = "恭喜获胜！"
        else
            self._titleText.text = "惜败一局"
        end
    end
    if self._reasonText then
        self._reasonText.text = FormatUtil.FormatGameOverReason(over.reason, GomokuModel.boardSize)
    end

    -- 2. 克隆并填充双方积分变动、最新积分与最新欢乐豆行
    if not self._tableBody or not self._rowTemplate then return end
    self:ClearDynamicChildren(self._tableBody, "RowTemplate")

    local details = over.details or {}
    for i = 1, #details do
        local d = details[i]
        local rowGo = CS.UnityEngine.Object.Instantiate(self._rowTemplate, self._tableBody)
        rowGo.name = "DetailRow_" .. tostring(i)
        rowGo:SetActive(true)
        local r = BaseUI.GetItemCollector(rowGo)
        if r then
            r:Get("NameText").text = tostring(d.nickname)
            r:Get("ColorText").text = (d.color == 1) and "黑棋" or "白棋"
            r:Get("ScoreDeltaText").text = FormatUtil.FormatSignedInt(d.scoreDelta)
            r:Get("NewScoreText").text = tostring(d.newScore)
            r:Get("NewBeansText").text = tostring(d.newBeans)
        end
    end
end

return GameOverModalUI
