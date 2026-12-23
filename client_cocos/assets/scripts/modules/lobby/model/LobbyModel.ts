/**
 * 大厅匹配队列状态模型。
 */
export class LobbyModel {
    private static matching = false;
    private static queueSize = 0;

    /** 查询当前是否正在匹配队列中 */
    public static isMatching(): boolean {
        // 1. 返回匹配状态标志
        return this.matching;
    }

    /** 设置当前匹配队列状态 */
    public static setMatching(v: boolean): void {
        // 1. 更新匹配中状态标志
        this.matching = v;
    }

    /** 获取当前匹配队列人数 */
    public static getQueueSize(): number {
        // 1. 返回缓存的队列人数
        return this.queueSize;
    }

    /** 设置当前匹配队列人数 */
    public static setQueueSize(size: number): void {
        // 1. 更新队列人数缓存
        this.queueSize = size;
    }

    /** 重置匹配状态与队列人数 */
    public static reset(): void {
        // 1. 复位匹配标志与队列计数
        this.matching = false;
        this.queueSize = 0;
    }
}
