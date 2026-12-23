using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Net.WebSockets;
using System.Threading;
using System.Threading.Tasks;
using UnityEngine;

namespace SimpleRustActor
{
    /*
     功能：零第三方依赖的加密 WebSocket 长连接管理器，后台 Task 驱动 ClientWebSocket 异步收发与 RSA/AES 加解密，
          主线程 Update 消费 ConcurrentQueue 安全回调至 Lua 业务层。
     */
    public class WebSocketManager : MonoSingleton<WebSocketManager>
    {
        private ClientWebSocket _ws;
        private CryptClientCodec _codec;
        private CancellationTokenSource _cts;
        private readonly ConcurrentQueue<Action> _mainThreadQueue = new ConcurrentQueue<Action>();
        private readonly SemaphoreSlim _sendLock = new SemaphoreSlim(1, 1);

        private int _sessionVersion;
        private volatile bool _handshakeReady;

        private Action _onConnected;
        private Action<byte[]> _onMessage;
        private Action<string> _onClosed;

        public bool IsReady => _handshakeReady && _ws != null && _ws.State == WebSocketState.Open;

        /// <summary>建立新的加密 WebSocket 连接并自动完成 RSA/AES 握手</summary>
        public void Connect(string wsUrl, Action onConnected, Action<byte[]> onMessage, Action<string> onClosed)
        {
            // 1. 清理旧会话并递增版本号屏蔽过期回调
            Disconnect();
            int version = Interlocked.Increment(ref _sessionVersion);

            // 2. 绑定回调委托并初始化新的 WS 与加密编解码器
            _onConnected = onConnected;
            _onMessage = onMessage;
            _onClosed = onClosed;
            _handshakeReady = false;

            _cts = new CancellationTokenSource();
            var token = _cts.Token;
            var ws = new ClientWebSocket();
            var codec = new CryptClientCodec();
            _ws = ws;
            _codec = codec;

            // 3. 在后台线程池启动连接握手与收包循环
            Task.Run(() => RunConnectionLoopAsync(version, wsUrl, ws, codec, token), token);
        }

        /// <summary>将 Lua 编码好的 ClientMsg 字节数组加密并异步发送至 Game 节点</summary>
        public void SendBytes(byte[] rawClientMsgBytes)
        {
            // 1. 校验连接与握手状态
            if (!IsReady || _codec == null || _ws == null || _cts == null)
            {
                Debug.LogWarning("[WebSocketManager] 网络连接尚未就绪，跳过发送");
                return;
            }

            // 2. 执行 AES-128-ECB/PKCS7 加密并附加 varint32 包头
            byte[] frame;
            try
            {
                frame = _codec.EncodeFrame(rawClientMsgBytes);
            }
            catch (Exception ex)
            {
                Debug.LogError($"[WebSocketManager] AES 加密失败: {ex.Message}");
                return;
            }

            // 3. 通过串行发送锁投递至 ClientWebSocket，防止并发 SendAsync 冲突
            var ws = _ws;
            var token = _cts.Token;
            Task.Run(async () =>
            {
                await _sendLock.WaitAsync(token).ConfigureAwait(false);
                try
                {
                    if (ws.State == WebSocketState.Open)
                    {
                        await ws.SendAsync(new ArraySegment<byte>(frame), WebSocketMessageType.Binary, true, token)
                            .ConfigureAwait(false);
                    }
                }
                catch (OperationCanceledException)
                {
                }
                catch (Exception ex)
                {
                    Debug.LogWarning($"[WebSocketManager] 发送异常: {ex.Message}");
                }
                finally
                {
                    _sendLock.Release();
                }
            }, token);
        }

        /// <summary>主动断开连接并释放底层套接字、加密器与主线程待派发队列</summary>
        public void Disconnect()
        {
            // 1. 推进版本号并解绑外部回调，阻断并发脏回调
            Interlocked.Increment(ref _sessionVersion);
            _handshakeReady = false;
            _onConnected = null;
            _onMessage = null;
            _onClosed = null;

            // 2. 取消并释放后台收发令牌
            var oldCts = _cts;
            _cts = null;
            if (oldCts != null)
            {
                try { oldCts.Cancel(); } catch { }
                oldCts.Dispose();
            }

            // 3. 中止并释放 ClientWebSocket 与 CryptClientCodec
            var oldWs = _ws;
            _ws = null;
            if (oldWs != null)
            {
                try { oldWs.Abort(); } catch { }
                oldWs.Dispose();
            }

            var oldCodec = _codec;
            _codec = null;
            oldCodec?.Dispose();

            // 4. 清空主线程队列残留事件
            while (_mainThreadQueue.TryDequeue(out _)) { }
        }

        /// <summary>后台连接、RSA 握手与二进制分片收包主循环</summary>
        private async Task RunConnectionLoopAsync(
            int version,
            string wsUrl,
            ClientWebSocket ws,
            CryptClientCodec codec,
            CancellationToken token)
        {
            string closeReason = "连接已断开";
            try
            {
                // 1. 发起 WebSocket 连接并发送 RSA-1024 公钥握手帧
                await ws.ConnectAsync(new Uri(wsUrl), token).ConfigureAwait(false);

                byte[] handshakeFrame = codec.CreateHandshakeFrame();
                await _sendLock.WaitAsync(token).ConfigureAwait(false);
                try
                {
                    await ws.SendAsync(new ArraySegment<byte>(handshakeFrame), WebSocketMessageType.Binary, true, token)
                        .ConfigureAwait(false);
                }
                finally
                {
                    _sendLock.Release();
                }

                // 2. 持续读取完整 WebSocket 二进制消息并送入加解密器拆包
                var recvTemp = new byte[8192];
                var payloads = new List<byte[]>(8);

                using (var msgStream = new MemoryStream(8192))
                {
                    while (!token.IsCancellationRequested && ws.State == WebSocketState.Open)
                    {
                        msgStream.SetLength(0);
                        WebSocketReceiveResult result;
                        do
                        {
                            result = await ws.ReceiveAsync(new ArraySegment<byte>(recvTemp), token)
                                .ConfigureAwait(false);

                            if (result.MessageType == WebSocketMessageType.Close)
                            {
                                closeReason = string.IsNullOrEmpty(result.CloseStatusDescription)
                                    ? $"连接已断开 (code={(int)(result.CloseStatus ?? WebSocketCloseStatus.NormalClosure)})"
                                    : result.CloseStatusDescription;
                                return;
                            }

                            if (result.Count > 0)
                            {
                                msgStream.Write(recvTemp, 0, result.Count);
                            }
                        } while (!result.EndOfMessage);

                        if (result.MessageType != WebSocketMessageType.Binary || msgStream.Length == 0)
                        {
                            continue;
                        }

                        // 3. 拆解 varint32 帧，握手完成或收到业务包后投递主线程派发
                        payloads.Clear();
                        codec.FeedChunk(msgStream.GetBuffer(), (int)msgStream.Length, out bool handshakeJustFinished, payloads);

                        if (handshakeJustFinished)
                        {
                            _handshakeReady = true;
                            EnqueueForVersion(version, () => _onConnected?.Invoke());
                        }

                        for (int i = 0; i < payloads.Count; i++)
                        {
                            byte[] packet = payloads[i];
                            EnqueueForVersion(version, () => _onMessage?.Invoke(packet));
                        }
                    }
                }
            }
            catch (OperationCanceledException)
            {
                return;
            }
            catch (Exception ex)
            {
                closeReason = _handshakeReady
                    ? $"网络异常断开: {ex.Message}"
                    : $"WebSocket 连接或握手失败: {ex.Message}";
            }
            finally
            {
                // 4. 非主动取消断开时，投递断线通知给上层
                _handshakeReady = false;
                if (!token.IsCancellationRequested)
                {
                    string finalReason = closeReason;
                    EnqueueForVersion(version, () => _onClosed?.Invoke(finalReason));
                }
            }
        }

        /// <summary>将带会话版本号校验的回调投递至主线程执行队列</summary>
        private void EnqueueForVersion(int version, Action action)
        {
            // 1. 包装版本号检查后入队，避免过期连接回调污染新会话
            _mainThreadQueue.Enqueue(() =>
            {
                if (_sessionVersion == version)
                {
                    action?.Invoke();
                }
            });
        }

        /// <summary>在 Unity 主线程逐帧消费网络事件队列</summary>
        private void Update()
        {
            // 1. 每帧上限消费 64 条回调，防止单帧尖峰卡顿
            int processed = 0;
            while (processed < 64 && _mainThreadQueue.TryDequeue(out Action action))
            {
                processed++;
                try
                {
                    action?.Invoke();
                }
                catch (Exception ex)
                {
                    Debug.LogError($"[WebSocketManager] 主线程回调异常: {ex}");
                }
            }
        }

        /// <summary>应用退出时通知基类并主动断开 WebSocket 连接</summary>
        protected override void OnApplicationQuit()
        {
            // 1. 标记应用退出状态
            base.OnApplicationQuit();

            // 2. 断开底层连接并释放线程与套接字资源
            Disconnect();
        }

        /// <summary>组件销毁时兜底断开 WebSocket 连接</summary>
        private void OnDestroy()
        {
            // 1. 释放底层连接与后台任务
            Disconnect();
        }
    }
}
