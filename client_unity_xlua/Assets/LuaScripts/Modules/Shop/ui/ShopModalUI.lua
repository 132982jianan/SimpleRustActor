--[[
 功能：棋亭商城弹窗视图（隶属 Modules/Shop/ui），生命周期前置、内部方法均以 _ 开头。
--]]
local Class = require("Core.Class")
local BaseUI = require("Core.BaseUI")
local EventConst = require("Constant.EventConst")
local UIWindowConst = require("Constant.UIWindowConst")
local FormatUtil = require("Core.FormatUtil")
local UIManager = require("Core.UIManager")
local ShopModel = require("Modules.Shop.model.ShopModel")
local ShopCtrl = require("Modules.Shop.ctrl.ShopCtrl")

local ShopModalUI = Class("ShopModalUI", BaseUI)

-- ==================== 生命周期函数 ====================

--- 初始化商城弹窗控件、关闭回调与货架更新事件
function ShopModalUI:OnInit()
    -- 1. 绑定控件引用并隐藏商品卡片模板
    self._backdropBtn = self:GetButton("BackdropBtn")
    self._titleText = self:GetText("TitleText")
    self._closeBtn = self:GetButton("CloseBtn")
    self._shopGrid = self:GetTransform("ShopGrid")
    self._cardTemplate = self:GetGameObject("CardTemplate")

    if self._cardTemplate then
        self._cardTemplate:SetActive(false)
    end

    -- 2. 绑定关闭弹窗成员方法（_OnXxxClick）
    self:AddClickListener(self._backdropBtn, self._OnCloseClick)
    self:AddClickListener(self._closeBtn, self._OnCloseClick)

    -- 3. 注册商城货架刷新事件成员方法（_OnEventXxx）
    self:AddEventListener(EventConst.ShopUpdatedEvent, self._OnEventShopUpdated)
end

--- 界面显示时刷新当日货架商品列表
function ShopModalUI:OnShow()
    -- 1. 渲染逻辑日标题与商品卡片网格
    self:_RefreshShelf()
end

-- ==================== 内部事件与交互回调 ====================

--- 响应关闭按钮或遮罩点击
function ShopModalUI:_OnCloseClick()
    -- 1. 关闭棋亭商城弹窗
    UIManager.HideWindow(UIWindowConst.ShopModalUI)
end

--- 响应商城货架更新事件
function ShopModalUI:_OnEventShopUpdated()
    -- 1. 重绘商城逻辑日标题与全部商品卡片
    self:_RefreshShelf()
end

--- 响应指定商品卡片购买/领取按钮点击
function ShopModalUI:_OnBuyItemClick(item)
    -- 1. 委托商城控制器发起领取或购买请求
    ShopCtrl.BuyItem(item)
end

-- ==================== 内部视图渲染方法 ====================

--- 刷新逻辑日标题与全部商品网格卡片
function ShopModalUI:_RefreshShelf()
    -- 1. 刷新标题栏上海逻辑日期
    if self._titleText then
        local dayStr = (ShopModel.day and ShopModel.day ~= "") and ShopModel.day or "--"
        self._titleText.text = "棋亭商城 · 逻辑日 " .. dayStr
    end

    -- 2. 清理旧商品卡片并按模型列表重新克隆渲染
    if not self._shopGrid or not self._cardTemplate then return end
    self:ClearDynamicChildren(self._shopGrid, "CardTemplate")

    local items = ShopModel.items or {}
    for i = 1, #items do
        local item = items[i]
        local cardGo = CS.UnityEngine.Object.Instantiate(self._cardTemplate, self._shopGrid)
        cardGo.name = "ShopItem_" .. tostring(item.shopId)
        cardGo:SetActive(true)

        local r = BaseUI.GetItemCollector(cardGo)
        if r then
            r:Get("NameText").text = tostring(item.name)
            r:Get("BeansText").text = "+" .. tostring(item.beans) .. " 欢乐豆"
            r:Get("PriceText").text = FormatUtil.FormatPriceFen(item.priceFen)
            r:Get("LimitText").text = string.format("今日 %d/%d", item.purchased, item.dailyLimit)

            local soldOut = item.purchased >= item.dailyLimit
            local buyBtn = r:Get("BuyBtn")
            local buyBtnText = r:Get("BuyBtnText")
            if buyBtn then
                buyBtn.interactable = not soldOut
                local captured = item
                buyBtn.onClick:AddListener(function()
                    self:_OnBuyItemClick(captured)
                end)
            end
            if buyBtnText then
                if soldOut then
                    buyBtnText.text = "今日已领完"
                elseif item.priceFen == 0 then
                    buyBtnText.text = "免费领取"
                else
                    buyBtnText.text = "模拟购买"
                end
            end
        end
    end
end

return ShopModalUI
