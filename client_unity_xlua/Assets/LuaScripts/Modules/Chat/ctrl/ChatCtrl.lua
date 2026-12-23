--[[
 功能：房间聊天控制器，负责发送房间频道消息、接收新消息推送与同步房间快照历史记录。
--]]
local EventBus = require("Core.EventBus")
local EventConst = require("Constant.EventConst")
local FormatUtil = require("Core.FormatUtil")
local ToastManager = require("Core.ToastManager")
local NetClient = require("Net.NetClient")
local ErrorText = require("Net.ErrorText")
local ProtoDefs = require("Proto.ProtoDefs")
local ChatModel = require("Modules.Chat.model.ChatModel")
local ChatApi = require("Modules.Chat.api.ChatApi")

local M = ProtoDefs.MsgId
local E = ProtoDefs.ErrorCode

local ChatCtrl = {}

-- ==================== 生命周期函数 ====================

--- 初始化房间聊天模块：注册内部事件与网络消息处理器
function ChatCtrl.Init()
    -- 1. 复位聊天缓存
    ChatModel.Reset()

    -- 2. 注册内部领域事件监听（_OnEventXxx）
    EventBus.On(EventConst.SessionResetEvent, ChatCtrl._OnEventSessionReset)

    -- 3. 注册服务端网络消息处理器（_OnMsgXxx）
    NetClient.AddMsgListener(M.MsgChatSendResp, ChatCtrl._OnMsgChatSendResp)
    NetClient.AddMsgListener(M.MsgChatMessagePush, ChatCtrl._OnMsgChatMessagePush)
end

-- ==================== 外部业务方法 ====================

--- 从五子棋房间全量快照恢复近期聊天记录
function ChatCtrl.LoadHistoryFromSnapshot(recentChats)
    -- 1. 覆盖写入房间历史聊天缓存
    ChatModel.SetHistory(recentChats)

    -- 2. 通知房聊视图刷新列表
    EventBus.Emit(EventConst.ChatUpdatedEvent)
end

--- 向当前对局房间发送一条文本聊天消息
function ChatCtrl.SendRoomChat(content)
    -- 1. 去除首尾空白并拦截空消息
    local trimmed = FormatUtil.Trim(content)
    if trimmed == "" then return end

    -- 2. 上行房间频道聊天请求
    ChatApi.SendRoomChat(trimmed)
end

-- ==================== 内部事件与网络消息回调 ====================

--- 处理内部会话重置事件：清空房间聊天缓存
function ChatCtrl._OnEventSessionReset()
    -- 1. 复位房间聊天数据模型
    ChatModel.Reset()
end

--- 处理发送聊天响应：失败时提示错误原因
function ChatCtrl._OnMsgChatSendResp(resp)
    -- 1. 校验错误码并在失败时弹出提示
    if resp.code ~= E.ErrOk then
        ToastManager.Show(ErrorText.Get(resp.code), "error")
    end
end

--- 处理新房间聊天消息推送：追加并裁剪至配置上限后刷新聊天面板
function ChatCtrl._OnMsgChatMessagePush(push)
    -- 1. 校验消息体并写入聊天缓存
    if not push.message then return end
    ChatModel.AppendMessage(push.message)

    -- 2. 通知房间聊天界面追加显示并滚底
    EventBus.Emit(EventConst.ChatUpdatedEvent)
end

return ChatCtrl
