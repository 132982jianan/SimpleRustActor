--[[
 功能：72 逻辑小时五子棋棋谱回放模块上行协议接口封装，集中管理历史列表查询与单局棋谱拉取请求。
--]]
local NetClient = require("Net.NetClient")
local ProtoDefs = require("Proto.ProtoDefs")

local M = ProtoDefs.MsgId
local ReplayApi = {}

--- 发送查询近 72 逻辑小时终局棋谱列表请求
function ReplayApi.GetReplayList()
    -- 1. 上行空载荷历史棋谱列表查询请求
    return NetClient.Send(M.MsgGomokuReplayListReq, {})
end

--- 发送按 replayId 拉取完整逐手回放棋谱请求
function ReplayApi.PlayReplay(replayId)
    -- 1. 组装目标棋谱 ID 并上行回放拉取请求
    return NetClient.Send(M.MsgGomokuReplayPlayReq, {
        replayId = replayId,
    })
end

return ReplayApi
