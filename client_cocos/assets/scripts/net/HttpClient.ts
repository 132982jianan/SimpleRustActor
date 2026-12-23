import { NetConst } from '../constant/NetConst';

interface GameAddressResponse {
    ip?: string;
    port?: number;
}

/**
 * Portal HTTP 寻址客户端（纯 async / await + AbortController 超时控制，服务端已默认开启全量 CORS）。
 */
export class HttpClient {
    /** 请求 Portal 寻址接口获取可用的 Game 节点 WebSocket 连接地址 */
    public static async fetchGameWsUrl(portalBaseUrl = ''): Promise<string> {
        // 1. 规范化 Portal 根地址并拼接 Game 寻址接口完整 URL
        const rawBase = portalBaseUrl.trim() || NetConst.DefaultPortalUrl;
        const base = rawBase.replace(/\/+$/, '');
        const url = `${base}${NetConst.PortalGamePath}`;

        // 2. 初始化 AbortController 与超时定时器以防网络挂起
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timerId = controller
            ? globalThis.setTimeout(() => controller.abort(), NetConst.HttpTimeoutMs)
            : null;

        try {
            // 3. 发起无缓存 GET 请求并校验 HTTP 状态码
            const response = await fetch(url, {
                method: 'GET',
                cache: 'no-store',
                signal: controller ? controller.signal : undefined,
            });
            if (!response.ok) {
                throw new Error(`请求 Portal 失败: HTTP ${response.status}`);
            }
            // 4. 解析 JSON 响应并校验返回的 ip 与 port 字段有效
            const payload = (await response.json()) as GameAddressResponse;
            if (!payload.ip || !payload.port) {
                throw new Error('集群尚未就绪（Portal 未返回可用 Game 节点）');
            }
            // 5. 兼容 IPv6 主机括号包裹并拼装最终 WebSocket 地址
            const host = payload.ip.includes(':') && !payload.ip.startsWith('[')
                ? `[${payload.ip}]`
                : payload.ip;
            return `${NetConst.WsScheme}${host}:${payload.port}${NetConst.GameWsPath}`;
        } catch (err) {
            // 6. 将超时中止异常转换为可读中文提示，其余异常原样抛出
            if (err instanceof Error && err.name === 'AbortError') {
                throw new Error(`请求 Portal 超时 (${url})`);
            }
            throw err;
        } finally {
            // 7. 无论成功失败均清理超时定时器
            if (timerId !== null) {
                globalThis.clearTimeout(timerId);
            }
        }
    }
}
