import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst, EventName } from '../../../constant/EventConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { EventBus, EventSubscriber } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { NetClient, NetMessageRouter } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';
import { ChatApi } from '../api/ChatApi';
import { ChatModel } from '../model/ChatModel';

/**
 * 房间聊天控制器。
 */
export class ChatCtrl implements NetMessageRouter, EventSubscriber {
    private static instance: ChatCtrl | null = null;

    public static getInstance(): ChatCtrl {
        if (!this.instance) {
            this.instance = new ChatCtrl();
        }
        return this.instance;
    }

    public init(): void {
        NetClient.registerRoute(proto.MsgId.MsgChatSendResp, this);
        NetClient.registerRoute(proto.MsgId.MsgChatMessagePush, this);
        EventBus.subscribe(EventConst.SessionResetEvent, this);
    }

    public async sendRoomChat(rawContent: string): Promise<boolean> {
        const trimmed = rawContent.trim();
        if (!trimmed) {
            return false;
        }
        const maxLen = ConfigManager.global().chatMaxContentLen;
        if (trimmed.length > maxLen) {
            await ToastManager.show(`聊天内容超过 ${maxLen} 字上限`, ToastKindConst.Error);
            return false;
        }
        ChatApi.sendRoomMessage(trimmed);
        return true;
    }

    public applySnapshotChats(list?: proto.IChatMessage[] | null): void {
        ChatModel.replaceHistory(list);
        EventBus.emit(EventConst.ChatUpdatedEvent);
    }

    public async onNetMessage(msgId: number, body: Uint8Array): Promise<void> {
        if (msgId === proto.MsgId.MsgChatSendResp) {
            const resp = proto.ChatSendResp.decode(body);
            if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
                await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
            }
            return;
        }
        if (msgId === proto.MsgId.MsgChatMessagePush) {
            const push = proto.ChatMessagePush.decode(body);
            ChatModel.appendMessage(push.message);
            EventBus.emit(EventConst.ChatUpdatedEvent);
        }
    }

    public onDomainEvent(eventName: EventName): void {
        if (eventName === EventConst.SessionResetEvent) {
            ChatModel.reset();
        }
    }
}
