--[[
 功能：房间聊天数据模型，缓存当前对局房间的近期聊天列表并按 Luban 配置上限自动裁剪。
--]]
local ConfigManager = require("Config.ConfigManager")

local ChatModel = {
    messages = {},
}

--- 清空房间聊天缓存
function ChatModel.Reset()
    -- 1. 重置消息数组为空表
    ChatModel.messages = {}
end

--- 从房间快照覆盖写入历史聊天记录
function ChatModel.SetHistory(rawList)
    -- 1. 将 proto.ChatMessage 列表转换为视图结构数组
    local list = {}
    local raw = rawList or {}
    for i = 1, #raw do
        local c = raw[i]
        list[#list + 1] = {
            msgUid = c.msgUid or i,
            senderId = c.senderId or 0,
            senderName = c.senderName or "",
            content = c.content or "",
            timestamp = c.timestamp or 0,
        }
    end

    -- 2. 替换本地缓存
    ChatModel.messages = list
end

--- 追加一条新聊天消息并按 Luban GlobalConfig.chatHistoryLimit 裁剪头部旧记录
function ChatModel.AppendMessage(msg)
    -- 1. 过滤空消息并追加到队尾
    if not msg then return end
    local g = ConfigManager.Global()
    local limit = math.max(1, g and g.chatHistoryLimit or 50)
    local list = ChatModel.messages
    list[#list + 1] = {
        msgUid = msg.msgUid or (#list + 1),
        senderId = msg.senderId or 0,
        senderName = msg.senderName or "",
        content = msg.content or "",
        timestamp = msg.timestamp or 0,
    }

    -- 2. 超出配置保留条数时移除最旧消息
    while #list > limit do
        table.remove(list, 1)
    end
end

return ChatModel
