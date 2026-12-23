using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Net.WebSockets;
using System.Threading;
using System.Threading.Tasks;
using SimpleRustActor.AOT.Constant;
using SimpleRustActor.AOT.Core;
using UnityEngine;

namespace SimpleRustActor.AOT.Network
{
    /*
     功能：零第三方依赖的加密 WebSocket 长连接管理器，后台 Task 驱动 ClientWebSocket 异步收发与 RSA/AES 加解密，
          主线程 Update 消费 ConcurrentQueue 安全回调至 HotUpdate 业务层。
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
            Disconnect();
            int version = Interlocked.Increment(ref _sessionVersion);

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

            Task.Run(() => RunConnectionLoopAsync(version, wsUrl, ws, codec, token), token);
        }

        /// <summary>将 protobuf-net 编码好的 ClientMsg 字节数组加密并异步发送至 Game 节点</summary>
        public void SendBytes(byte[] rawClientMsgBytes)
        {
            if (!IsReady || _codec == null || _ws == null || _cts == null)
            {
                Debug.LogWarning("[WebSocketManager] 网络连接尚未就绪，跳过发送");
                return;
            }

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
            Interlocked.Increment(ref _sessionVersion);
            _handshakeReady = false;
            _onConnected = null;
            _onMessage = null;
            _onClosed = null;

            var oldCts = _cts;
            _cts = null;
            if (oldCts != null)
            {
                try { oldCts.Cancel(); } catch { }
                oldCts.Dispose();
            }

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

            while (_mainThreadQueue.TryDequeue(out _)) { }
        }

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

                var recvTemp = new byte[NetConst.ReceiveChunkSize];
                var payloads = new List<byte[]>(8);

                using (var msgStream = new MemoryStream(NetConst.ReceiveChunkSize))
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
                _handshakeReady = false;
                if (!token.IsCancellationRequested)
                {
                    string finalReason = closeReason;
                    EnqueueForVersion(version, () => _onClosed?.Invoke(finalReason));
                }
            }
        }

        private void EnqueueForVersion(int version, Action action)
        {
            _mainThreadQueue.Enqueue(() =>
            {
                if (_sessionVersion == version)
                {
                    action?.Invoke();
                }
            });
        }

        private void Update()
        {
            int processed = 0;
            while (processed < NetConst.MainThreadMaxDrainPerFrame && _mainThreadQueue.TryDequeue(out Action action))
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

        protected override void OnApplicationQuit()
        {
            base.OnApplicationQuit();
            Disconnect();
        }

        private void OnDestroy()
        {
            Disconnect();
        }
    }
}
