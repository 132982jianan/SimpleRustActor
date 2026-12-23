--[[
 功能：对手求和确认弹窗视图（隶属 Modules/Gomoku/ui），生命周期前置、内部方法均以 _ 开头。
--]]
local Class = require("Core.Class")
local BaseUI = require("Core.BaseUI")
local GomokuModel = require("Modules.Gomoku.model.GomokuModel")
local GomokuCtrl = require("Modules.Gomoku.ctrl.GomokuCtrl")

local DrawOfferModalUI = Class("DrawOfferModalUI", BaseUI)

-- ==================== 生命周期函数 ====================

--- 初始化求和弹窗控件与按钮回调
function DrawOfferModalUI:OnInit()
    -- 1. 绑定控件引用
    self._descText = self:GetText("DescText")
    self._acceptBtn = self:GetButton("AcceptBtn")
    self._rejectBtn = self:GetButton("RejectBtn")

    -- 2. 绑定同意与拒绝成员方法（_OnXxxClick）
    self:AddClickListener(self._acceptBtn, self._OnAcceptClick)
    self:AddClickListener(self._rejectBtn, self._OnRejectClick)
end

--- 展示发起求和的对手昵称
function DrawOfferModalUI:OnShow()
    -- 1. 读取求和发起方信息并提取展示昵称
    local from = GomokuModel.incomingDrawFrom
    local nick = from and from.nickname or "对手"

    -- 2. 更新弹窗提示文案
    if self._descText then
        self._descText.text = string.format("%s 请求与您协议和棋，是否同意？", nick)
    end
end

-- ==================== 内部交互回调 ====================

--- 响应同意和棋按钮点击
function DrawOfferModalUI:_OnAcceptClick()
    -- 1. 委托控制器上行同意和棋回应
    GomokuCtrl.RespondDraw(true)
end

--- 响应拒绝和棋按钮点击
function DrawOfferModalUI:_OnRejectClick()
    -- 1. 委托控制器上行拒绝和棋回应
    GomokuCtrl.RespondDraw(false)
end

return DrawOfferModalUI
