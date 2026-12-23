import { FormatUtil } from '../../../core/FormatUtil';

/**
 * 分布式逻辑时钟模型（保存服务端与本机偏移毫秒数，按 Asia/Shanghai 展示）。
 */
export class ClockModel {
    private static serverTimeOffsetMs = 0;
    private static currentLogicalMs = Date.now();

    /** 记录服务端时间戳与本机时钟的毫秒偏移量 */
    public static syncServerTime(serverMs: number): void {
        // 1. 当服务端时间有效时计算差值并刷新当前逻辑时间
        if (serverMs > 0) {
            this.serverTimeOffsetMs = serverMs - Date.now();
            this.currentLogicalMs = serverMs;
        }
    }

    /** 基于本机时间与已同步偏移量推进当前逻辑时间 */
    public static refreshNow(): void {
        // 1. 按本机当前毫秒数加上服务端偏移量更新缓存
        this.currentLogicalMs = Date.now() + this.serverTimeOffsetMs;
    }

    /** 获取当前逻辑时钟毫秒数 */
    public static getLogicalTimeMs(): number {
        // 1. 返回缓存的当前逻辑时间戳
        return this.currentLogicalMs;
    }

    /** 获取按上海时区格式化后的逻辑时间文本 */
    public static getLogicalTimeText(): string {
        // 1. 将逻辑时间戳格式化为可读的日期时间字符串
        return FormatUtil.formatShanghaiDateTime(this.currentLogicalMs);
    }

    /** 重置时钟偏移与当前逻辑时间 */
    public static reset(): void {
        // 1. 清零时间偏移并恢复为当前本机时间
        this.serverTimeOffsetMs = 0;
        this.currentLogicalMs = Date.now();
    }
}
