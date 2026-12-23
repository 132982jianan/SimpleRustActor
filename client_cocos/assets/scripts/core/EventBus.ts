import { EventName } from '../constant/EventConst';

export interface EventSubscriber {
    onDomainEvent(eventName: EventName, payload?: unknown): void | Promise<void>;
}

/**
 * 强类型内部领域事件总线（基于接口订阅者，避免匿名回调散落与泄漏）。
 */
export class EventBus {
    private static readonly subscribers = new Map<EventName, Set<EventSubscriber>>();

    public static subscribe(eventName: EventName, subscriber: EventSubscriber): void {
        let bucket = this.subscribers.get(eventName);
        if (!bucket) {
            bucket = new Set<EventSubscriber>();
            this.subscribers.set(eventName, bucket);
        }
        bucket.add(subscriber);
    }

    public static unsubscribe(eventName: EventName, subscriber: EventSubscriber): void {
        const bucket = this.subscribers.get(eventName);
        if (!bucket) {
            return;
        }
        bucket.delete(subscriber);
        if (bucket.size === 0) {
            this.subscribers.delete(eventName);
        }
    }

    public static unsubscribeAll(subscriber: EventSubscriber): void {
        for (const [eventName, bucket] of this.subscribers.entries()) {
            bucket.delete(subscriber);
            if (bucket.size === 0) {
                this.subscribers.delete(eventName);
            }
        }
    }

    public static emit(eventName: EventName, payload?: unknown): void {
        const bucket = this.subscribers.get(eventName);
        if (!bucket || bucket.size === 0) {
            return;
        }
        for (const subscriber of [...bucket]) {
            try {
                const ret = subscriber.onDomainEvent(eventName, payload);
                if (ret && typeof (ret as Promise<void>).catch === 'function') {
                    void (ret as Promise<void>).catch((err: unknown) => {
                        console.error(`[EventBus] 异步处理事件 ${eventName} 异常:`, err);
                    });
                }
            } catch (err) {
                console.error(`[EventBus] 处理事件 ${eventName} 异常:`, err);
            }
        }
    }

    public static clear(): void {
        this.subscribers.clear();
    }
}
