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

        public static void Init()
        {
            ProtoCodec.Init();
            Handlers.Clear();
            _connected = false;
            _heartbeatTimer = 0f;
        }

        public static void Tick(float dt)
        {
            if (!IsConnected) return;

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

            Handlers[msgId] = new HandlerEntry
            {
                MessageType = typeof(T),
                Dispatch = obj => callback((T)obj),
            };
        }

        public static void Connect(string wsUrl, Action onConnected)
        {
            _connected = false;
            _heartbeatTimer = 0f;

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
            if (!IsConnected)
            {
                ToastManager.Show("网络连接尚未就绪", ToastKindConst.Error);
                return false;
            }

            byte[] raw = ProtoCodec.EncodeClientMsg(bodyMessage);
            WebSocketManager.Instance.SendBytes(raw);
            return true;
        }

        public static void Disconnect()
        {
            _connected = false;
            _heartbeatTimer = 0f;
            if (WebSocketManager.Instance != null)
            {
                WebSocketManager.Instance.Disconnect();
            }
        }

        private static void OnRawMessage(byte[] rawBytes)
        {
            if (!ProtoCodec.TryDecodeClientMsg(rawBytes, out MsgId msgId, out byte[] body))
            {
                return;
            }

            if (!Handlers.TryGetValue(msgId, out HandlerEntry entry))
            {
                return;
            }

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
