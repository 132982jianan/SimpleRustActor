/**
 * 大厅匹配队列状态模型。
 */
export class LobbyModel {
    private static matching = false;
    private static queueSize = 0;

    public static isMatching(): boolean {
        return this.matching;
    }

    public static setMatching(v: boolean): void {
        this.matching = v;
    }

    public static getQueueSize(): number {
        return this.queueSize;
    }

    public static setQueueSize(size: number): void {
        this.queueSize = size;
    }

    public static reset(): void {
        this.matching = false;
        this.queueSize = 0;
    }
}
