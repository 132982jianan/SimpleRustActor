import { NetConst } from '../constant/NetConst';

interface GameAddressResponse {
    ip?: string;
    port?: number;
}

/**
 * Portal HTTP 寻址客户端（纯 async / await + AbortController 超时控制，服务端已默认开启全量 CORS）。
 */
export class HttpClient {
    public static async fetchGameWsUrl(portalBaseUrl = ''): Promise<string> {
        const rawBase = portalBaseUrl.trim() || NetConst.DefaultPortalUrl;
        const base = rawBase.replace(/\/+$/, '');
        const url = `${base}${NetConst.PortalGamePath}`;

        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timerId = controller
            ? globalThis.setTimeout(() => controller.abort(), NetConst.HttpTimeoutMs)
            : null;

        try {
            const response = await fetch(url, {
                method: 'GET',
                cache: 'no-store',
                signal: controller ? controller.signal : undefined,
            });
            if (!response.ok) {
                throw new Error(`请求 Portal 失败: HTTP ${response.status}`);
            }
            const payload = (await response.json()) as GameAddressResponse;
            if (!payload.ip || !payload.port) {
                throw new Error('集群尚未就绪（Portal 未返回可用 Game 节点）');
            }
            const host = payload.ip.includes(':') && !payload.ip.startsWith('[')
                ? `[${payload.ip}]`
                : payload.ip;
            return `${NetConst.WsScheme}${host}:${payload.port}${NetConst.GameWsPath}`;
        } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') {
                throw new Error(`请求 Portal 超时 (${url})`);
            }
            throw err;
        } finally {
            if (timerId !== null) {
                globalThis.clearTimeout(timerId);
            }
        }
    }
}
