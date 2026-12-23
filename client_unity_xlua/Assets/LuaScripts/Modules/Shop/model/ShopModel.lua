--[[
 功能：棋亭商城数据模型，保存当前上海逻辑日期与按 Luban sortOrder 排序的商城货架列表。
--]]
local ConfigManager = require("Config.ConfigManager")

local ShopModel = {
    day = "",
    items = {},
}

--- 清空商城货架数据
function ShopModel.Reset()
    -- 1. 置空当前逻辑日期与商品列表缓存
    ShopModel.day = ""
    ShopModel.items = {}
end

--- 合并服务端下发货架与 Luban TbShopConfig 配置并按 sortOrder 升序排序
function ShopModel.ApplyShelf(shelf)
    -- 1. 过滤空货架并写入当前逻辑日期
    if not shelf then return end
    ShopModel.day = shelf.day or ""

    -- 2. 逐条合并服务端实时限购额度与 Luban 静态商品元数据
    local items = {}
    local rawItems = shelf.items or {}
    for i = 1, #rawItems do
        local it = rawItems[i]
        local cfg = ConfigManager.GetShop(it.shopId or 0)
        items[#items + 1] = {
            shopId = it.shopId or 0,
            name = (it.name and it.name ~= "" and it.name) or (cfg and cfg.name) or "",
            priceFen = it.priceFen or (cfg and cfg.priceFen) or 0,
            beans = it.beans or (cfg and cfg.beans) or 0,
            dailyLimit = (it.dailyLimit and it.dailyLimit > 0 and it.dailyLimit) or (cfg and cfg.dailyLimit) or 1,
            purchased = it.purchased or 0,
            iconKey = (it.iconKey and it.iconKey ~= "" and it.iconKey) or (cfg and cfg.iconKey) or "bowl",
            sortOrder = cfg and cfg.sortOrder or i,
        }
    end

    -- 3. 按策划配置 sortOrder 升序排列后写回模型
    table.sort(items, function(a, b) return a.sortOrder < b.sortOrder end)
    ShopModel.items = items
end

return ShopModel
