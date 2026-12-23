--[[
 功能：全服双维度排行榜模块上行协议接口封装，集中管理积分榜与豆子榜查询请求。
--]]
local NetClient = require("Net.NetClient")
local ProtoDefs = require("Proto.ProtoDefs")

local M = ProtoDefs.MsgId
local RankApi = {}

--- 发送查询指定类型排行榜请求
function RankApi.GetRankList(topN, rankType)
    return NetClient.Send(M.MsgRankListReq, {
        topN = topN,
        rankType = rankType,
    })
end

return RankApi
