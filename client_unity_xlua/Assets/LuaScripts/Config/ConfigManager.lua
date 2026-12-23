--[[
 功能：Luban 纯 Lua 配置表加载与只读查询管理器，统一提供 Global / Rank / Shop 三张前端配置表访问。
--]]
local ConfigManager = {}

local _tables = {}
local _rankList = {}
local _shopList = {}
local _initialized = false

--- 按 Luban 生成的 schema.lua 加载全部纯 Lua 数据表并构建有序缓存
function ConfigManager.Init()
    -- 1. 幂等校验
    if _initialized then return end

    -- 2. 读取 Luban Schema 并按表定义加载全部纯 Lua 数据模块
    local schema = require("Config.Gen.schema")
    for _, tbl in ipairs(schema.tables) do
        local data = require("Config.Data." .. tbl.file)
        _tables[tbl.name] = data
    end

    -- 3. 构建按 rankId 升序排列的排行榜配置缓存
    _rankList = {}
    if _tables.TbRankConfig then
        for _, item in pairs(_tables.TbRankConfig) do
            _rankList[#_rankList + 1] = item
        end
        table.sort(_rankList, function(a, b) return a.rankId < b.rankId end)
    end

    -- 4. 构建按 sortOrder 升序排列的商城商品配置缓存
    _shopList = {}
    if _tables.TbShopConfig then
        for _, item in pairs(_tables.TbShopConfig) do
            _shopList[#_shopList + 1] = item
        end
        table.sort(_shopList, function(a, b) return (a.sortOrder or 0) < (b.sortOrder or 0) end)
    end

    _initialized = true
end

--- 获取全局竖表配置 TbGlobalConfig
function ConfigManager.Global()
    -- 1. 确保配置已加载并返回全局配置表
    if not _initialized then ConfigManager.Init() end
    return _tables.TbGlobalConfig
end

--- 按排行榜 ID 查询单条排行榜配置
function ConfigManager.GetRank(rankId)
    -- 1. 确保配置已加载并按 rankId 查表返回
    if not _initialized then ConfigManager.Init() end
    return _tables.TbRankConfig and _tables.TbRankConfig[rankId] or nil
end

--- 获取有序排行榜配置列表
function ConfigManager.GetRankList()
    -- 1. 确保配置已加载并返回预排序排行榜列表
    if not _initialized then ConfigManager.Init() end
    return _rankList
end

--- 按商品编号查询单条商城配置
function ConfigManager.GetShop(shopId)
    -- 1. 确保配置已加载并按 shopId 查表返回
    if not _initialized then ConfigManager.Init() end
    return _tables.TbShopConfig and _tables.TbShopConfig[shopId] or nil
end

--- 获取按 sortOrder 升序排列的商城配置列表
function ConfigManager.GetShopList()
    -- 1. 确保配置已加载并返回预排序商城列表
    if not _initialized then ConfigManager.Init() end
    return _shopList
end

--- 读取每日免费领豆商品的单次发豆数（供大厅功能卡片动态展示）
function ConfigManager.GetFreeShopBeans()
    -- 1. 遍历有序商城配置定位免费档商品
    local list = ConfigManager.GetShopList()
    for i = 1, #list do
        if list[i].priceFen == 0 then
            return list[i].beans
        end
    end

    -- 2. 无免费档时返回保底默认值
    return 200
end

return ConfigManager
