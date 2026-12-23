import { EventConst } from '../constant/EventConst';
import { NetConst } from '../constant/NetConst';
import { EventBus } from '../core/EventBus';
import { proto } from '../proto/game_proto';
import { CryptClientCodec } from './CryptClientCodec';
import { ProtoCodec } from './ProtoCodec';

export interface ProtoDecoder<T> {
    decode(reader: Uint8Array): T;
}

export type NetMessageHandler<T> = (msg: T) => void | Promise<void>;

interface RegisteredRoute {
    decodeAndInvoke: (body: Uint8Array) => void | Promise<void>;
}

/**
 * 加密 WebSocket 长连接客户端：
 * - 纯 async / await 完成加密握手；
 * - 按 msgId 一对一注册强类型 onXxx 处理方法，由框架自动解码后直接派发，消除 switch/case 样板代码。
 */
export class NetClient {
    private static ws: WebSocket | null = null;
    private static codec: CryptClientCodec | null = null;
    private static heartbeatElapsedSec = 0;
    private static readonly routes = new Map<number, RegisteredRoute>();

    /** 注册协议号对应的 Protobuf 解码器与强类型业务回调路由 */
    public static register<T>(
        msgId: number,
        decoder: ProtoDecoder<T>,
        handler: NetMessageHandler<T>,
        target: unknown,
    ): void {
        // 1. 将解码并绑定上下文调用的闭包按 msgId 写入路由表
        this.routes.set(msgId, {
            decodeAndInvoke: (body: Uint8Array) => {
                const msg = decoder.decode(body);
                return handler.call(target, msg);
            },
        });
    }

    /** 清空所有已注册的协议消息路由 */
    public static clearRoutes(): void {
        // 1. 清除全局协议路由映射表
        this.routes.clear();
    }

    /** 判断 WebSocket 连接已打开且加密握手已完成 */
    public static isReady(): boolean {
        // 1. 综合校验连接句柄、OPEN 状态与编解码器握手完成态
        return Boolean(
            this.ws
            && this.ws.readyState === WebSocket.OPEN
            && this.codec
            && this.codec.isHandshakeDone(),
        );
    }

    /** 建立加密 WebSocket 连接并在完成 RSA/AES 握手后返回 */
    public static async connect(wsUrl: string): Promise<void> {
        // 1. 静默断开任何残留旧连接，避免并发连接互相干扰
        this.disconnect(false);
        // 2. 创建新的加解密编解码器与 WebSocket 实例并设置握手超时守卫
        await new Promise<void>((resolve, reject) => {
            let settled = false;
            const codec = new CryptClientCodec();
            this.codec = codec;
            const ws = new WebSocket(wsUrl);
            ws.binaryType = 'arraybuffer';
            this.ws = ws;

            const timeoutId = globalThis.setTimeout(() => {
                if (!settled) {
                    settled = true;
                    this.disconnect(false);
                    reject(new Error(`连接或加密握手超时: ${wsUrl}`));
                }
            }, NetConst.WsConnectTimeoutMs);

            const settleOk = (): void => {
                if (settled) return;
                settled = true;
                globalThis.clearTimeout(timeoutId);
                this.heartbeatElapsedSec = 0;
                resolve();
            };

            const settleErr = (err: Error): void => {
                if (settled) return;
                settled = true;
                globalThis.clearTimeout(timeoutId);
                reject(err);
            };

            // 3. 底层建连成功后立即发送客户端 RSA 公钥握手帧
            ws.onopen = (): void => {
                try {
                    ws.send(codec.createHandshakeFrame());
                } catch (err) {
                    settleErr(err instanceof Error ? err : new Error(String(err)));
                    ws.close();
                }
            };

            // 4. 收到二进制消息后送入编解码器完成握手或解码业务帧并按路由派发
            ws.onmessage = (event: MessageEvent): void => {
                if (!(event.data instanceof ArrayBuffer)) {
                    return;
                }
                try {
                    const { handshakeJustFinished, payloads } = codec.feedChunk(
                        new Uint8Array(event.data),
                    );
                    if (handshakeJustFinished) {
                        settleOk();
                    }
                    for (const raw of payloads) {
                        const { msgId, body } = ProtoCodec.decodeClientMsg(raw);
                        this.dispatch(msgId, body);
                    }
                } catch (err) {
                    settleErr(err instanceof Error ? err : new Error(String(err)));
                    ws.close();
                }
            };

            // 5. 连接错误时立刻以失败态结束握手 Promise
            ws.onerror = (): void => {
                settleErr(new Error(`WebSocket 连接失败: ${wsUrl}`));
            };

            // 6. 连接关闭时清理超时器、重置当前活跃连接并广播断线事件
            ws.onclose = (ev: CloseEvent): void => {
                globalThis.clearTimeout(timeoutId);
                const reason = ev.reason || `连接已断开 (code=${ev.code})`;
                if (!settled) {
                    settleErr(new Error(`WebSocket 在握手完成前关闭 (code=${ev.code})`));
                }
                if (this.ws === ws) {
                    this.ws = null;
                    this.codec = null;
                    this.heartbeatElapsedSec = 0;
                    EventBus.emit(EventConst.NetDisconnectedEvent, reason);
                }
            };
        });
    }

    /** 封装协议包、AES 加密并通过当前 WebSocket 发送至服务端 */
    public static send(msgId: number, bodyBytes: Uint8Array = new Uint8Array(0)): void {
        // 1. 校验网络连接与加密握手均已就绪
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.codec?.isHandshakeDone()) {
            throw new Error('网络连接尚未就绪');
        }
        // 2. 编码外层 ClientMsg 并将加密帧写入底层 WebSocket
        const packet = ProtoCodec.encodeClientMsg(msgId, bodyBytes);
        this.ws.send(this.codec.encodeFrame(packet));
    }

    /** 主动断开并清理当前 WebSocket 连接（可选广播断线事件） */
    public static disconnect(emitEvent = false): void {
        // 1. 重置心跳计时并摘除当前连接与编解码器引用
        this.heartbeatElapsedSec = 0;
        const old = this.ws;
        this.ws = null;
        this.codec = null;
        // 2. 解绑旧 WebSocket 事件回调并在未关闭时主动 close
        if (old) {
            old.onopen = null;
            old.onmessage = null;
            old.onerror = null;
            old.onclose = null;
            if (old.readyState === WebSocket.OPEN || old.readyState === WebSocket.CONNECTING) {
                old.close();
            }
        }
        // 3. 按需向领域事件总线派发主动断线事件
        if (emitEvent) {
            EventBus.emit(EventConst.NetDisconnectedEvent, '主动断开连接');
        }
    }

    /** 帧驱动心跳计时器，达到心跳间隔时自动发送 HeartBeatReq */
    public static tick(dt: number): void {
        // 1. 连接未就绪时直接跳过
        if (!this.isReady()) {
            return;
        }
        // 2. 累加经过时间，未达心跳周期则等待下一帧
        this.heartbeatElapsedSec += dt;
        if (this.heartbeatElapsedSec < NetConst.HeartbeatIntervalSec) {
            return;
        }
        // 3. 归零计时并编码发送带当前时间戳的心跳请求
        this.heartbeatElapsedSec = 0;
        const body = proto.HeartBeatReq.encode(
            proto.HeartBeatReq.create({ clientTime: Date.now() }),
        ).finish();
        this.send(proto.MsgId.MsgHeartBeatReq, body);
    }

    /** 根据 msgId 查找路由并安全派发协议体至对应业务处理器 */
    private static dispatch(msgId: number, body: Uint8Array): void {
        // 1. 检索已注册的协议路由，未注册则静默忽略
        const route = this.routes.get(msgId);
        if (!route) {
            return;
        }
        // 2. 解码并调用业务回调，隔离捕获同步与异步执行异常
        try {
            const ret = route.decodeAndInvoke(body);
            if (ret && typeof (ret as Promise<void>).catch === 'function') {
                void (ret as Promise<void>).catch((err: unknown) => {
                    console.error(`[NetClient] 异步处理协议 msgId=${msgId} 异常:`, err);
                });
            }
        } catch (err) {
            console.error(`[NetClient] 处理协议 msgId=${msgId} 异常:`, err);
        }
    }
}
