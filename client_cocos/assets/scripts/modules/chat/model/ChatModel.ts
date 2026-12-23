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

    public static replaceHistory(list?: proto.IChatMessage[] | null): void {
        const limit = Math.max(1, ConfigManager.global().chatHistoryLimit);
        const mapped = (list ?? []).map((item) => this.parseItem(item));
        this.messages = mapped.slice(-limit);
    }

    public static appendMessage(item?: proto.IChatMessage | null): void {
        if (!item) {
            return;
        }
        const limit = Math.max(1, ConfigManager.global().chatHistoryLimit);
        this.messages.push(this.parseItem(item));
        if (this.messages.length > limit) {
            this.messages = this.messages.slice(-limit);
        }
    }

    public static getMessages(): readonly ChatMsgView[] {
        return this.messages;
    }

    public static reset(): void {
        this.messages = [];
    }

    private static parseItem(item: proto.IChatMessage): ChatMsgView {
        return {
            msgUid: ProtoCodec.toSafeNumber(item.msgUid),
            senderId: ProtoCodec.toSafeNumber(item.senderId),
            senderName: item.senderName || '',
            content: item.content || '',
            timestamp: ProtoCodec.toSafeNumber(item.timestamp),
        };
    }
}
