--[[
 功能：排行榜数据模型，保存当前选中的榜单类型、前 N 名列表及自身排名与数值。
--]]
local ProtoDefs = require("Proto.ProtoDefs")

local RankModel = {
    rankType = ProtoDefs.RankType.RankScore,
    entries = {},
    myRank = 0,
    myScore = 0,
}

--- 复位排行榜状态
function RankModel.Reset()
    RankModel.rankType = ProtoDefs.RankType.RankScore
    RankModel.entries = {}
    RankModel.myRank = 0
    RankModel.myScore = 0
end

return RankModel
