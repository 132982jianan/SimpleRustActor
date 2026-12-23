--[[
 功能：五子棋对弈房间上行协议接口封装，集中管理落子、认输、发起求和与回应求和请求。
--]]
local NetClient = require("Net.NetClient")
local ProtoDefs = require("Proto.ProtoDefs")

local M = ProtoDefs.MsgId
local GomokuApi = {}

--- 发送棋盘落子请求
function GomokuApi.Move(x, y)
    -- 1. 组装落子坐标载荷并上行至服务端
    return NetClient.Send(M.MsgGomokuMoveReq, {
        x = x,
        y = y,
    })
end

--- 发送主动认输请求
function GomokuApi.Resign()
    -- 1. 上行空载荷认输请求协议
    return NetClient.Send(M.MsgGomokuResignReq, {})
end

--- 发送协议求和请求
function GomokuApi.OfferDraw()
    -- 1. 上行空载荷求和请求协议
    return NetClient.Send(M.MsgGomokuDrawOfferReq, {})
end

--- 发送回应对手求和请求（accept=true 同意和棋，false 拒绝继续）
function GomokuApi.RespondDraw(accept)
    -- 1. 组装是否同意求和标志并上行至服务端
    return NetClient.Send(M.MsgGomokuDrawRespondReq, {
        accept = accept == true,
    })
end

return GomokuApi
