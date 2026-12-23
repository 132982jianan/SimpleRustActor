using System;
using System.Collections.Generic;
using SimpleRustActor.AOT.Constant;
using SimpleRustActor.AOT.Core;
using SimpleRustActor.AOT.Network;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Proto;
using UnityEngine;

namespace SimpleRustActor.HotUpdate.Net
{
    /*
     功能：纯网络通信与强类型协议路由中心，负责加密 WebSocket 连接托管、10 秒心跳保活、
          以及基于 ProtoMsgRegistry 的泛型自动编解码与分发，业务层零消息号与类型名硬编码。
     */
    public static class NetClient
    {
        private struct HandlerEntry
        {
            public Type MessageType;
            public Action<object> Dispatch;
        }

        private static readonly Dictionary<MsgId, HandlerEntry> Handlers = new Dictionary<MsgId, HandlerEntry>();
        private static bool _connected;
        private static float _heartbeatTimer;

        public static bool IsConnected => _connected && WebSocketManager.Instance != null && WebSocketManager.Instance.IsReady;

        /// <summary>初始化协议编解码器并重置路由表、连接态与心跳计时器</summary>
        public static void Init()
        {
            // 1. 初始化 ProtoCodec 并清空历史协议处理器与连接状态
            ProtoCodec.Init();
            Handlers.Clear();
            _connected = false;
            _heartbeatTimer = 0f;
        }

        /// <summary>每帧累计心跳计时并在到达周期时自动发送 HeartBeatReq</summary>
        public static void Tick(float dt)
        {
            // 1. 仅在长连接已就绪时累计心跳间隔
            if (!IsConnected) return;

            // 2. 达到心跳周期后重置计时并发送带客户端时间戳的心跳包
            _heartbeatTimer += dt;
            if (_heartbeatTimer >= NetConst.HeartbeatIntervalSeconds)
            {
                _heartbeatTimer = 0f;
                Send(new HeartBeatReq { ClientTime = UIRuntimeHelper.NowUnixMs() });
            }
        }

        /// <summary>按泛型协议类型自动推导 MsgId 并注册强类型下行消息监听器</summary>
        public static void AddMsgListener<T>(Action<T> callback) where T : class
        {
            // 1. 校验回调非空并通过 ProtoMsgRegistry 反查目标类型对应的 MsgId
            if (callback == null) return;
            if (!ProtoMsgRegistry.TryGetMsgId<T>(out MsgId msgId))
            {
                Debug.LogError($"[NetClient] 未在 ProtoMsgRegistry 找到监听类型: {typeof(T).Name}");
                return;
            }
            if (Handlers.ContainsKey(msgId))
            {
                Debug.LogWarning($"[NetClient] 重复注册消息监听器: {msgId}");
            }

            // 2. 将消息目标类型与强类型派发包装委托写入路由表
            Handlers[msgId] = new HandlerEntry
            {
                MessageType = typeof(T),
                Dispatch = obj => callback((T)obj),
            };
        }

        /// <summary>连接指定 WebSocket 地址并绑定握手就绪、收包分发与断线广播回调</summary>
        public static void Connect(string wsUrl, Action onConnected)
        {
            // 1. 重置本地连接态与心跳计时器
            _connected = false;
            _heartbeatTimer = 0f;

            // 2. 委托 WebSocketManager 建连并桥接建连、收包与断线领域事件
            WebSocketManager.Instance.Connect(
                wsUrl,
                () =>
                {
                    _connected = true;
                    _heartbeatTimer = 0f;
                    onConnected?.Invoke();
                },
                OnRawMessage,
                reason =>
                {
                    _connected = false;
                    _heartbeatTimer = 0f;
                    EventBus.Emit(EventConst.NetDisconnectedEvent, reason);
                });
        }

        /// <summary>按强类型协议实体自动推导 MsgId 编码并发送至服务端</summary>
        public static bool Send<T>(T bodyMessage) where T : class
        {
            // 1. 校验长连接就绪状态，未就绪时弹出错误提示并拦截发送
            if (!IsConnected)
            {
                ToastManager.Show("网络连接尚未就绪", ToastKindConst.Error);
                return false;
            }

            // 2. 编码为外层 ClientMsg 字节数组并交由 WebSocketManager 加密发出
            byte[] raw = ProtoCodec.EncodeClientMsg(bodyMessage);
            WebSocketManager.Instance.SendBytes(raw);
            return true;
        }

        /// <summary>断开当前网络连接并重置本地连接态与心跳计时器</summary>
        public static void Disconnect()
        {
            // 1. 复位连接状态并通知底层 WebSocketManager 断开释放资源
            _connected = false;
            _heartbeatTimer = 0f;
            if (WebSocketManager.Instance != null)
            {
                WebSocketManager.Instance.Disconnect();
            }
        }

        /// <summary>解包服务端下行明文字节流并按 MsgId 路由给已注册的业务处理器</summary>
        private static void OnRawMessage(byte[] rawBytes)
        {
            // 1. 拆解顶层 ClientMsg 提取 MsgId 与内层业务消息字节
            if (!ProtoCodec.TryDecodeClientMsg(rawBytes, out MsgId msgId, out byte[] body))
            {
                return;
            }

            // 2. 查表匹配对应的协议处理器，未监听消息静默忽略
            if (!Handlers.TryGetValue(msgId, out HandlerEntry entry))
            {
                return;
            }

            // 3. 反序列化为具体强类型实体并安全派发回调
            try
            {
                object decoded = ProtoCodec.DecodeBody(entry.MessageType, body);
                entry.Dispatch(decoded);
            }
            catch (Exception ex)
            {
                Debug.LogError($"[NetClient] 处理消息 {msgId} 异常: {ex}");
            }
        }
    }
}
