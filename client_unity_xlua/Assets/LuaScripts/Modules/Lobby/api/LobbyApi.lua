--[[
 功能：大厅与快速匹配模块上行协议接口封装，集中管理开始匹配与取消匹配退豆请求。
--]]
local NetClient = require("Net.NetClient")
local ProtoDefs = require("Proto.ProtoDefs")

local M = ProtoDefs.MsgId
local LobbyApi = {}

--- 发送开始五子棋快速匹配请求
function LobbyApi.StartMatch()
    -- 1. 上行空载荷开始匹配请求协议
    return NetClient.Send(M.MsgGomokuMatchStartReq, {})
end

--- 发送取消五子棋快速匹配请求
function LobbyApi.CancelMatch()
    -- 1. 上行空载荷取消匹配请求协议
    return NetClient.Send(M.MsgGomokuMatchCancelReq, {})
end

return LobbyApi
