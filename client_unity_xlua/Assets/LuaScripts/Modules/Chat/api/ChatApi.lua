--[[
 功能：房间聊天模块上行协议接口封装，集中管理房间频道聊天发送请求。
--]]
local NetClient = require("Net.NetClient")
local ProtoDefs = require("Proto.ProtoDefs")

local M = ProtoDefs.MsgId
local ChatApi = {}

--- 发送房间频道文本聊天消息
function ChatApi.SendRoomChat(content)
    -- 1. 组装房间频道聊天消息体并上行至服务端
    return NetClient.Send(M.MsgChatSendReq, {
        channel = ProtoDefs.ChatChannel.ChatRoom,
        content = content,
    })
end

return ChatApi
