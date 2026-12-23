import { FormatUtil } from '../../../core/FormatUtil';

/**
 * 分布式逻辑时钟模型（保存服务端与本机偏移毫秒数，按 Asia/Shanghai 展示）。
 */
export class ClockModel {
    private static serverTimeOffsetMs = 0;
    private static currentLogicalMs = Date.now();

    public static syncServerTime(serverMs: number): void {
        if (serverMs > 0) {
            this.serverTimeOffsetMs = serverMs - Date.now();
            this.currentLogicalMs = serverMs;
        }
    }

    public static refreshNow(): void {
        this.currentLogicalMs = Date.now() + this.serverTimeOffsetMs;
    }

    public static getLogicalTimeMs(): number {
        return this.currentLogicalMs;
    }

    public static getLogicalTimeText(): string {
        return FormatUtil.formatShanghaiDateTime(this.currentLogicalMs);
    }

    public static reset(): void {
        this.serverTimeOffsetMs = 0;
        this.currentLogicalMs = Date.now();
    }
}
