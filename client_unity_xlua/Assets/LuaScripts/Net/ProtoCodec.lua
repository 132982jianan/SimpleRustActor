--[[
 功能：starwing/lua-protobuf 编解码封装，负责加载 protoc 导出的 game_proto.pb.bytes 并统一处理 proto.ClientMsg 封包/拆包。
--]]
local pb = require("pb")
local ProtoDefs = require("Proto.ProtoDefs")

local ProtoCodec = {}
local _loaded = false

--- 初始化 lua-protobuf 选项并从磁盘/StreamingAssets 加载二进制描述集
function ProtoCodec.Init()
    -- 1. 幂等校验
    if _loaded then return end

    -- 2. 启用 enum_as_value 与 use_default_values 选项，与 Vue protobufjs 语义保持 100% 对齐
    pb.option("enum_as_value")
    pb.option("use_default_values")

    -- 3. 读取二进制描述文件并注册到 lua-protobuf 运行时
    local bytes = CS.SimpleRustActor.LuaManager.Instance:ReadBinaryFile("Proto/game_proto.pb.bytes")
    assert(bytes ~= nil, "[ProtoCodec] 读取 Proto/game_proto.pb.bytes 失败")

    local ok, err = pb.load(bytes)
    assert(ok, "[ProtoCodec] pb.load 失败: " .. tostring(err))
    _loaded = true
end

--- 将 Lua 表按指定 proto 类型编码为二进制串
function ProtoCodec.Encode(typeName, data)
    -- 1. 调用 lua-protobuf 序列化表结构为二进制载荷
    return pb.encode(typeName, data or {})
end

--- 将二进制串按指定 proto 类型解码为 Lua 表
function ProtoCodec.Decode(typeName, bytes)
    -- 1. 调用 lua-protobuf 反序列化二进制载荷为 Lua 表
    return pb.decode(typeName, bytes or "")
end

--- 将业务消息编码并包裹为顶层 proto.ClientMsg 二进制包
function ProtoCodec.EncodeClientMsg(msgId, bodyTypeName, bodyTable)
    -- 1. 编码内层业务消息体
    local bodyBytes = ""
    if bodyTypeName then
        bodyBytes = pb.encode(bodyTypeName, bodyTable or {})
    end

    -- 2. 组装并编码顶层 ClientMsg
    return pb.encode("proto.ClientMsg", {
        msgId = msgId,
        body = bodyBytes,
    })
end

--- 解码顶层 proto.ClientMsg，返回消息号与内层业务字节串
function ProtoCodec.DecodeClientMsg(rawBytes)
    -- 1. 解包顶层 ClientMsg 并提取 msgId 与 body
    local msg = pb.decode("proto.ClientMsg", rawBytes)
    return msg.msgId or 0, msg.body or ""
end

ProtoCodec.Defs = ProtoDefs
return ProtoCodec
