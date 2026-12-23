--[[
 功能：纯网络通信与协议路由中心，负责加密 WebSocket 连接托管、10 秒心跳保活、
      以及基于 ProtoDefs.MsgType 自动按 MsgId 编解码与分发，业务层零 proto 字符串硬编码。
--]]
local EventBus = require("Core.EventBus")
local EventConst = require("Constant.EventConst")
local ToastKindConst = require("Constant.ToastKindConst")
local ToastManager = require("Core.ToastManager")
local ProtoCodec = require("Net.ProtoCodec")
local ProtoDefs = require("Proto.ProtoDefs")

local M = ProtoDefs.MsgId
local MsgType = ProtoDefs.MsgType
local Helper = CS.SimpleRustActor.UIRuntimeHelper

local NetClient = {}

local _handlers = {}
local _connected = false
local _heartbeatTimer = 0

-- ==================== 生命周期与注册函数 ====================

--- 初始化协议描述集与消息路由表
function NetClient.Init()
    -- 1. 加载 lua-protobuf 二进制描述集
    ProtoCodec.Init()

    -- 2. 复位路由注册表与连接心跳状态
    _handlers = {}
    _connected = false
    _heartbeatTimer = 0
end

--- 每帧累计心跳计时器，每 10 秒发送一次 HeartBeatReq 保活与校时
function NetClient.Tick(dt)
    -- 1. 未连接时不发送心跳
    if not NetClient.IsConnected() then return end

    -- 2. 到达 10 秒周期后上行客户端当前时间戳
    _heartbeatTimer = _heartbeatTimer + dt
    if _heartbeatTimer >= 10.0 then
        _heartbeatTimer = 0
        NetClient.Send(M.MsgHeartBeatReq, {
            clientTime = Helper.NowUnixMs(),
        })
    end
end

--- 按 MsgId 注册下行消息监听器（自动从 ProtoDefs.MsgType 推导解码类型）
function NetClient.AddMsgListener(msgId, callback)
    -- 1. 校验消息号在 ProtoDefs.MsgType 中存在映射且未重复注册
    local protoTypeName = MsgType[msgId]
    if not protoTypeName then
        CS.UnityEngine.Debug.LogError("[NetClient] 未在 ProtoDefs.MsgType 找到 msgId=" .. tostring(msgId))
        return
    end
    if _handlers[msgId] then
        CS.UnityEngine.Debug.LogWarning("[NetClient] 重复注册消息监听器 msgId=" .. tostring(msgId))
    end

    -- 2. 写入消息路由表
    _handlers[msgId] = {
        typeName = protoTypeName,
        callback = callback,
    }
end

-- ==================== 连接与发包方法 ====================

--- 查询当前加密通道是否已握手就绪
function NetClient.IsConnected()
    -- 1. 联合检查 Lua 连接标记与 C# WebSocketManager 握手就绪状态
    return _connected and CS.SimpleRustActor.WebSocketManager.Instance.IsReady
end

--- 建立加密 WebSocket 连接并挂载收包路由与断线事件广播
function NetClient.Connect(wsUrl, onConnected)
    -- 1. 重置连接状态与心跳计时器
    _connected = false
    _heartbeatTimer = 0

    -- 2. 委托 C# WebSocketManager 完成连接、RSA/AES 握手与主线程回调
    CS.SimpleRustActor.WebSocketManager.Instance:Connect(
        wsUrl,
        function()
            _connected = true
            _heartbeatTimer = 0
            if onConnected then
                onConnected()
            end
        end,
        function(rawBytes)
            NetClient._OnRawMessage(rawBytes)
        end,
        function(reason)
            _connected = false
            _heartbeatTimer = 0
            EventBus.Emit(EventConst.NetDisconnectedEvent, reason)
        end
    )
end

--- 按 MsgId 自动查找 ProtoDefs.MsgType 编码并发送一条客户端上行业务协议
function NetClient.Send(msgId, bodyTable)
    -- 1. 校验网络连接状态与消息类型映射
    if not NetClient.IsConnected() then
        ToastManager.Show("网络连接尚未就绪", ToastKindConst.Error)
        return false
    end

    local protoTypeName = MsgType[msgId]
    if not protoTypeName then
        CS.UnityEngine.Debug.LogError("[NetClient] 未在 ProtoDefs.MsgType 找到发送类型 msgId=" .. tostring(msgId))
        return false
    end

    -- 2. 封包为 proto.ClientMsg 并交由 C# 层加密发送
    local raw = ProtoCodec.EncodeClientMsg(msgId, protoTypeName, bodyTable)
    CS.SimpleRustActor.WebSocketManager.Instance:SendBytes(raw)
    return true
end

--- 主动断开底层 WebSocket 连接并清理心跳状态
function NetClient.Disconnect()
    -- 1. 重置连接标记与心跳计时器，并通知 C# 传输层断开套接字
    _connected = false
    _heartbeatTimer = 0
    CS.SimpleRustActor.WebSocketManager.Instance:Disconnect()
end

-- ==================== 内部收包分发方法 ====================

--- 解包顶层 ClientMsg 并安全派发给对应业务模块监听器
function NetClient._OnRawMessage(rawBytes)
    -- 1. 拆解外层 ClientMsg 获取消息号与内层业务字节
    local msgId, body = ProtoCodec.DecodeClientMsg(rawBytes)
    local entry = _handlers[msgId]
    if not entry then return end

    -- 2. 按注册的 Proto 类型解码并在 xpcall 保护下派发
    local decoded = ProtoCodec.Decode(entry.typeName, body)
    local ok, err = xpcall(entry.callback, debug.traceback, decoded)
    if not ok then
        CS.UnityEngine.Debug.LogError(string.format("[NetClient] 处理消息 %d 异常: %s", msgId, tostring(err)))
    end
end

return NetClient
