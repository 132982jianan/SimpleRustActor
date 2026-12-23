import { ConfigManager } from '../../../config/ConfigManager';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';

export interface ChatMsgView {
    msgUid: number;
    senderId: number;
    senderName: string;
    content: string;
    timestamp: number;
}

/**
 * 房间聊天记录模型（严格按 Luban TbGlobalConfig.chatHistoryLimit 裁剪上限）。
 */
export class ChatModel {
    private static messages: ChatMsgView[] = [];

    /** 用全量历史记录替换当前聊天列表并按上限裁剪 */
    public static replaceHistory(list?: proto.IChatMessage[] | null): void {
        // 1. 获取全局配置的聊天历史保留条数上限
        const limit = Math.max(1, ConfigManager.global().chatHistoryLimit);
        // 2. 转换协议条目并截取最新若干条覆盖缓存
        const mapped = (list ?? []).map((item) => this.parseItem(item));
        this.messages = mapped.slice(-limit);
    }

    /** 追加单条聊天消息并在超限时裁掉最早记录 */
    public static appendMessage(item?: proto.IChatMessage | null): void {
        // 1. 过滤空消息
        if (!item) {
            return;
        }
        // 2. 解析并追加消息，超过容量上限时仅保留最新记录
        const limit = Math.max(1, ConfigManager.global().chatHistoryLimit);
        this.messages.push(this.parseItem(item));
        if (this.messages.length > limit) {
            this.messages = this.messages.slice(-limit);
        }
    }

    /** 获取只读的聊天消息列表 */
    public static getMessages(): readonly ChatMsgView[] {
        // 1. 返回当前缓存的聊天消息数组
        return this.messages;
    }

    /** 清空本地聊天记录 */
    public static reset(): void {
        // 1. 重置消息数组为空
        this.messages = [];
    }

    /** 将协议层聊天消息转换为视图模型对象 */
    private static parseItem(item: proto.IChatMessage): ChatMsgView {
        // 1. 转换数值字段并补全默认字符串后返回
        return {
            msgUid: ProtoCodec.toSafeNumber(item.msgUid),
            senderId: ProtoCodec.toSafeNumber(item.senderId),
            senderName: item.senderName || '',
            content: item.content || '',
            timestamp: ProtoCodec.toSafeNumber(item.timestamp),
        };
    }
}
