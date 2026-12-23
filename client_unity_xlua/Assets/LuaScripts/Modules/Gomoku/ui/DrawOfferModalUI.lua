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
    local from = GomokuModel.incomingDrawFrom
    local nick = from and from.nickname or "对手"
    if self._descText then
        self._descText.text = string.format("%s 请求与您协议和棋，是否同意？", nick)
    end
end

-- ==================== 内部交互回调 ====================

function DrawOfferModalUI:_OnAcceptClick() GomokuCtrl.RespondDraw(true) end
function DrawOfferModalUI:_OnRejectClick() GomokuCtrl.RespondDraw(false) end

return DrawOfferModalUI
