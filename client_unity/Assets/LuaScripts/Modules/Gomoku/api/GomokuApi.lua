--[[
 功能：五子棋对弈房间上行协议接口封装，集中管理落子、认输、发起求和与回应求和请求。
--]]
local NetClient = require("Net.NetClient")
local ProtoDefs = require("Proto.ProtoDefs")

local M = ProtoDefs.MsgId
local GomokuApi = {}

--- 发送棋盘落子请求
function GomokuApi.Move(x, y)
    return NetClient.Send(M.MsgGomokuMoveReq, {
        x = x,
        y = y,
    })
end

--- 发送主动认输请求
function GomokuApi.Resign()
    return NetClient.Send(M.MsgGomokuResignReq, {})
end

--- 发送协议求和请求
function GomokuApi.OfferDraw()
    return NetClient.Send(M.MsgGomokuDrawOfferReq, {})
end

--- 发送回应对手求和请求（accept=true 同意和棋，false 拒绝继续）
function GomokuApi.RespondDraw(accept)
    return NetClient.Send(M.MsgGomokuDrawRespondReq, {
        accept = accept == true,
    })
end

return GomokuApi
