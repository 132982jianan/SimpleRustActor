--[[
 功能：棋亭商城控制器，负责拉取上海逻辑日商城货架、每日免费领豆与模拟购豆交互。
--]]
local EventBus = require("Core.EventBus")
local EventConst = require("Constant.EventConst")
local UIWindowConst = require("Constant.UIWindowConst")
local UIManager = require("Core.UIManager")
local ToastManager = require("Core.ToastManager")
local NetClient = require("Net.NetClient")
local ErrorText = require("Net.ErrorText")
local ProtoDefs = require("Proto.ProtoDefs")

local ShopModel = require("Modules.Shop.model.ShopModel")
local ShopApi = require("Modules.Shop.api.ShopApi")

local M = ProtoDefs.MsgId
local E = ProtoDefs.ErrorCode

local ShopCtrl = {}

-- ==================== 生命周期函数 ====================

--- 初始化商城模块：注册弹窗、内部事件与网络消息处理器
function ShopCtrl.Init()
    -- 1. 复位商城状态
    ShopModel.Reset()

    -- 2. 注册内部领域事件监听（_OnEventXxx）
    EventBus.On(EventConst.SessionResetEvent, ShopCtrl._OnEventSessionReset)

    -- 3. 注册服务端网络消息处理器（_OnMsgXxx）
    NetClient.AddMsgListener(M.MsgShopShelfPush, ShopCtrl._OnMsgShopShelfPush)
    NetClient.AddMsgListener(M.MsgShopListResp, ShopCtrl._OnMsgShopListResp)
    NetClient.AddMsgListener(M.MsgShopBuyResp, ShopCtrl._OnMsgShopBuyResp)
end

-- ==================== 外部业务方法 ====================

--- 打开棋亭商城弹窗并拉取当日最新货架
function ShopCtrl.Open()
    -- 1. 打开弹窗并请求服务端商城货架列表
    UIManager.ShowModal(UIWindowConst.ShopModalUI)
    ShopApi.GetShopList()
end

--- 发起指定商品的免费领取或模拟购买请求
function ShopCtrl.BuyItem(item)
    -- 1. 校验商品对象并携带逻辑日与当前已购次数防重提交
    if not item then return end
    ShopApi.BuyItem(item.shopId, ShopModel.day, item.purchased, item.priceFen, item.beans)
end

-- ==================== 内部事件与网络消息回调 ====================

--- 处理内部会话重置事件：清空商城货架数据
function ShopCtrl._OnEventSessionReset()
    -- 1. 复位商城货架数据模型
    ShopModel.Reset()
end

--- 处理商城货架主动同步推送：刷新货架与今日限购次数
function ShopCtrl._OnMsgShopShelfPush(push)
    -- 1. 合并写入最新货架与限购数据
    ShopModel.ApplyShelf(push.shelf)

    -- 2. 广播商城货架更新事件
    EventBus.Emit(EventConst.ShopUpdatedEvent)
end

--- 处理商城列表响应：成功刷新货架，失败提示错误
function ShopCtrl._OnMsgShopListResp(resp)
    -- 1. 校验错误码并在成功时写入货架并广播刷新
    if resp.code == E.ErrOk then
        ShopModel.ApplyShelf(resp.shelf)
        EventBus.Emit(EventConst.ShopUpdatedEvent)
    else
        -- 2. 拉取失败时弹出服务端错误提示
        ToastManager.Show(ErrorText.Get(resp.code), "error")
    end
end

--- 处理商城购买/领取响应：无论成功失败均同步最新货架并播报到账结果
function ShopCtrl._OnMsgShopBuyResp(resp)
    -- 1. 立即同步服务端返回的最新货架状态
    ShopModel.ApplyShelf(resp.shelf)
    EventBus.Emit(EventConst.ShopUpdatedEvent)

    -- 2. 按结果弹出到账成功或限购/刷新失败提示
    if resp.code == E.ErrOk then
        ToastManager.Show("领取/购买成功！到账 +" .. tostring(resp.addedBeans or 0) .. " 欢乐豆", "ok")
    else
        ToastManager.Show(ErrorText.Get(resp.code), "error")
    end
end

return ShopCtrl
