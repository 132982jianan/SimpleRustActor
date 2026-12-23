import { EventName } from '../constant/EventConst';

export type EventHandler<T = unknown> = (payload: T) => void | Promise<void>;

interface EventBinding {
    handler: EventHandler<unknown>;
    target: unknown;
}

/**
 * 强类型内部领域事件总线：按事件一对一注册独立 onXxx 方法，支持按 target 一键注销。
 */
export class EventBus {
    private static readonly listeners = new Map<EventName, EventBinding[]>();

    /** 订阅指定领域事件（同 handler 与 target 自动去重） */
    public static on<T = unknown>(
        eventName: EventName,
        handler: EventHandler<T>,
        target?: unknown,
    ): void {
        // 1. 获取或初始化当前事件对应的监听桶
        let bucket = this.listeners.get(eventName);
        if (!bucket) {
            bucket = [];
            this.listeners.set(eventName, bucket);
        }
        // 2. 检查是否已存在相同回调与上下文的绑定
        const exists = bucket.some(
            (item) => item.handler === (handler as EventHandler<unknown>) && item.target === target,
        );
        // 3. 未重复时追加到监听列表
        if (!exists) {
            bucket.push({ handler: handler as EventHandler<unknown>, target });
        }
    }

    /** 取消指定事件上单个回调与上下文的订阅 */
    public static off<T = unknown>(
        eventName: EventName,
        handler: EventHandler<T>,
        target?: unknown,
    ): void {
        // 1. 查找事件监听桶，不存在则直接返回
        const bucket = this.listeners.get(eventName);
        if (!bucket) {
            return;
        }
        // 2. 过滤掉匹配的监听项
        const remaining = bucket.filter(
            (item) => !(item.handler === (handler as EventHandler<unknown>) && item.target === target),
        );
        // 3. 桶为空时移除键，否则更新剩余监听列表
        if (remaining.length === 0) {
            this.listeners.delete(eventName);
        } else {
            this.listeners.set(eventName, remaining);
        }
    }

    /** 按目标对象批量注销其在所有事件上的订阅 */
    public static offTarget(target: unknown): void {
        // 1. 遍历所有事件桶并剔除属于该 target 的监听项
        for (const [eventName, bucket] of this.listeners.entries()) {
            const remaining = bucket.filter((item) => item.target !== target);
            // 2. 桶清空则删除事件键，否则回写剩余监听项
            if (remaining.length === 0) {
                this.listeners.delete(eventName);
            } else {
                this.listeners.set(eventName, remaining);
            }
        }
    }

    /** 派发指定领域事件并隔离捕获同步与异步监听异常 */
    public static emit<T = unknown>(eventName: EventName, payload?: T): void {
        // 1. 获取事件监听桶，无订阅者时直接返回
        const bucket = this.listeners.get(eventName);
        if (!bucket || bucket.length === 0) {
            return;
        }
        // 2. 基于快照遍历回调，防止回调内增删订阅破坏迭代
        for (const binding of [...bucket]) {
            try {
                // 3. 绑定上下文调用处理器，并捕获异步 Promise 拒绝异常
                const ret = binding.handler.call(binding.target, payload as unknown);
                if (ret && typeof (ret as Promise<void>).catch === 'function') {
                    void (ret as Promise<void>).catch((err: unknown) => {
                        console.error(`[EventBus] 异步处理事件 ${eventName} 异常:`, err);
                    });
                }
            } catch (err) {
                // 4. 捕获同步异常避免中断后续监听者执行
                console.error(`[EventBus] 处理事件 ${eventName} 异常:`, err);
            }
        }
    }

    /** 清空所有领域事件订阅 */
    public static clear(): void {
        // 1. 清除全局监听映射表
        this.listeners.clear();
    }
}
