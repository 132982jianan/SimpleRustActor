--[[
 功能：棋亭商城模块上行协议接口封装，集中管理商城货架查询与免费领豆/模拟购豆请求。
--]]
local NetClient = require("Net.NetClient")
local ProtoDefs = require("Proto.ProtoDefs")

local M = ProtoDefs.MsgId
local ShopApi = {}

--- 发送查询商城货架与当日限购额度请求
function ShopApi.GetShopList()
    -- 1. 上行空载荷商城货架列表查询请求
    return NetClient.Send(M.MsgShopListReq, {})
end

--- 发送免费领豆或模拟购豆请求
function ShopApi.BuyItem(shopId, day, purchased, priceFen, beans)
    -- 1. 组装商品 ID、逻辑日与防重校验参数并上行购买请求
    return NetClient.Send(M.MsgShopBuyReq, {
        shopId = shopId,
        day = day,
        purchased = purchased,
        priceFen = priceFen,
        beans = beans,
    })
end

return ShopApi
