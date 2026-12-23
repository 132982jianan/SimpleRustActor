--[[
 功能：玩家档案与资产数据模型，维护当前登录玩家昵称、欢乐豆、竞技积分与五子棋战绩摘要。
--]]
local ConfigManager = require("Config.ConfigManager")

local PlayerModel = {
    brief = nil,
}

--- 清空当前登录玩家档案
function PlayerModel.Reset()
    -- 1. 置空内存中的玩家档案缓存
    PlayerModel.brief = nil
end

--- 将 proto.PlayerBrief 结构体规范解析为客户端标准档案表
function PlayerModel.ParseBrief(b)
    -- 1. 读取 Luban 全局默认积分与区服配置作为兜底
    local g = ConfigManager.Global()
    local stats = b and b.gomokuStats or nil

    -- 2. 组装完整档案视图结构
    return {
        playerId = b and b.playerId or 0,
        nickname = (b and b.nickname ~= "" and b.nickname) or "棋手",
        score = b and b.score or (g and g.initScore or 1000),
        beans = b and b.beans or 0,
        online = b == nil or b.online ~= false,
        wins = stats and stats.wins or 0,
        losses = stats and stats.losses or 0,
        draws = stats and stats.draws or 0,
        sectorId = (b and b.sectorId and b.sectorId > 0 and b.sectorId) or (g and g.defaultSectorId or 1),
    }
end

--- 覆盖写入最新玩家档案
function PlayerModel.SetBrief(protoBrief)
    -- 1. 规范化解析协议档案并覆盖写入模型
    PlayerModel.brief = PlayerModel.ParseBrief(protoBrief)
end

--- 局部更新玩家欢乐豆余额
function PlayerModel.SetBeans(beans)
    -- 1. 仅当档案存在且新豆子数有效时更新余额
    if PlayerModel.brief and beans ~= nil then
        PlayerModel.brief.beans = beans
    end
end

--- 返回当前玩家唯一 ID（未登录返回 0）
function PlayerModel.GetPlayerId()
    -- 1. 从玩家档案读取 playerId，未就绪时兜底返回 0
    return PlayerModel.brief and PlayerModel.brief.playerId or 0
end

return PlayerModel
