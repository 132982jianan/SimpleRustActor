import { EventConst } from '../constant/EventConst';
import { NetConst } from '../constant/NetConst';
import { EventBus } from '../core/EventBus';
import { proto } from '../proto/game_proto';
import { CryptClientCodec } from './CryptClientCodec';
import { ProtoCodec } from './ProtoCodec';

export interface NetMessageRouter {
    onNetMessage(msgId: number, body: Uint8Array): void | Promise<void>;
}

/**
 * 加密 WebSocket 长连接客户端（纯 async / await 握手 + GameApp.update 驱动 10s 心跳 + msgId 路由分发）。
 */
export class NetClient {
    private static ws: WebSocket | null = null;
    private static codec: CryptClientCodec | null = null;
    private static heartbeatElapsedSec = 0;
    private static readonly routers = new Map<number, NetMessageRouter>();

    public static registerRoute(msgId: number, router: NetMessageRouter): void {
        this.routers.set(msgId, router);
    }

    public static clearRoutes(): void {
        this.routers.clear();
    }

    public static isReady(): boolean {
        return Boolean(
            this.ws
            && this.ws.readyState === WebSocket.OPEN
            && this.codec
            && this.codec.isHandshakeDone(),
        );
    }

    public static async connect(wsUrl: string): Promise<void> {
        this.disconnect(false);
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

            ws.onopen = (): void => {
                try {
                    ws.send(codec.createHandshakeFrame());
                } catch (err) {
                    settleErr(err instanceof Error ? err : new Error(String(err)));
                    ws.close();
                }
            };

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

            ws.onerror = (): void => {
                settleErr(new Error(`WebSocket 连接失败: ${wsUrl}`));
            };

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

    public static send(msgId: number, bodyBytes: Uint8Array = new Uint8Array(0)): void {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.codec?.isHandshakeDone()) {
            throw new Error('网络连接尚未就绪');
        }
        const packet = ProtoCodec.encodeClientMsg(msgId, bodyBytes);
        this.ws.send(this.codec.encodeFrame(packet));
    }

    public static disconnect(emitEvent = false): void {
        this.heartbeatElapsedSec = 0;
        const old = this.ws;
        this.ws = null;
        this.codec = null;
        if (old) {
            old.onopen = null;
            old.onmessage = null;
            old.onerror = null;
            old.onclose = null;
            if (old.readyState === WebSocket.OPEN || old.readyState === WebSocket.CONNECTING) {
                old.close();
            }
        }
        if (emitEvent) {
            EventBus.emit(EventConst.NetDisconnectedEvent, '主动断开连接');
        }
    }

    public static tick(dt: number): void {
        if (!this.isReady()) {
            return;
        }
        this.heartbeatElapsedSec += dt;
        if (this.heartbeatElapsedSec < NetConst.HeartbeatIntervalSec) {
            return;
        }
        this.heartbeatElapsedSec = 0;
        const body = proto.HeartBeatReq.encode(
            proto.HeartBeatReq.create({ clientTime: Date.now() }),
        ).finish();
        this.send(proto.MsgId.MsgHeartBeatReq, body);
    }

    private static dispatch(msgId: number, body: Uint8Array): void {
        const router = this.routers.get(msgId);
        if (!router) {
            return;
        }
        try {
            const ret = router.onNetMessage(msgId, body);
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
