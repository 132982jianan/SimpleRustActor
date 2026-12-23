using System;
using System.IO;
using ProtoBuf.Meta;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Net
{
    /*
     功能：protobuf-net v3 协议编解码封装，统一通过 RuntimeTypeModel.Default 的非泛型接口执行
          Serialize / Deserialize（配合 AutoCompile = false），100% 规避 IL2CPP Emit 与 AOT 泛型桥接陷阱。
     */
    public static class ProtoCodec
    {
        public static void Init()
        {
            RuntimeTypeModel.Default.AutoCompile = false;
        }

        /// <summary>按对象类型自动查表编码为顶层 ClientMsg 字节数组</summary>
        public static byte[] EncodeClientMsg<T>(T bodyMessage) where T : class
        {
            if (bodyMessage == null)
            {
                throw new ArgumentNullException(nameof(bodyMessage));
            }
            if (!ProtoMsgRegistry.TryGetMsgId(bodyMessage.GetType(), out MsgId msgId))
            {
                throw new InvalidOperationException($"[ProtoCodec] 未在 ProtoMsgRegistry 中找到消息类型: {bodyMessage.GetType().Name}");
            }
            return EncodeClientMsg(msgId, bodyMessage);
        }

        /// <summary>显式指定 MsgId 编码为顶层 ClientMsg 字节数组</summary>
        public static byte[] EncodeClientMsg(MsgId msgId, object bodyMessage)
        {
            byte[] innerBody = SerializeBody(bodyMessage);
            var envelope = new ClientMsg
            {
                MsgId = msgId,
                Body = innerBody
            };
            return SerializeBody(envelope);
        }

        /// <summary>拆解外层 ClientMsg，提取 MsgId 与业务消息二进制体</summary>
        public static bool TryDecodeClientMsg(byte[] rawBytes, out MsgId msgId, out byte[] body)
        {
            msgId = default;
            body = Array.Empty<byte>();
            if (rawBytes == null || rawBytes.Length == 0) return false;

            var envelope = (ClientMsg)DecodeBody(typeof(ClientMsg), rawBytes);
            if (envelope == null) return false;

            msgId = envelope.MsgId;
            body = envelope.Body ?? Array.Empty<byte>();
            return true;
        }

        /// <summary>将任意 [ProtoContract] 业务消息序列化为字节数组</summary>
        public static byte[] SerializeBody(object message)
        {
            if (message == null) return Array.Empty<byte>();
            using (var ms = new MemoryStream(128))
            {
                RuntimeTypeModel.Default.Serialize(ms, message);
                return ms.ToArray();
            }
        }

        /// <summary>按目标 Type 反序列化内层业务消息字节（空字节返回默认实例，兼容 proto3 全默认值包）</summary>
        public static object DecodeBody(Type messageType, byte[] bytes)
        {
            if (messageType == null) throw new ArgumentNullException(nameof(messageType));
            if (bytes == null || bytes.Length == 0)
            {
                return Activator.CreateInstance(messageType);
            }

            using (var ms = new MemoryStream(bytes, false))
            {
                return RuntimeTypeModel.Default.Deserialize(ms, null, messageType);
            }
        }
    }
}
