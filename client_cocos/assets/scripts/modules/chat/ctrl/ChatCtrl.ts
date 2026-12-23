import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst } from '../../../constant/EventConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { EventBus } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';
import { ChatApi } from '../api/ChatApi';
import { ChatModel } from '../model/ChatModel';

/**
 * 房间聊天控制器：每条协议与事件一对一绑定独立 onXxx 方法。
 */
export class ChatCtrl {
    private static instance: ChatCtrl | null = null;

    /** 获取聊天控制器单例 */
    public static getInstance(): ChatCtrl {
        // 1. 懒加载创建并返回唯一实例
        if (!this.instance) {
            this.instance = new ChatCtrl();
        }
        return this.instance;
    }

    /** 初始化聊天协议监听与会话重置订阅 */
    public init(): void {
        // 1. 注册聊天发送响应与实时聊天消息推送协议
        NetClient.register(proto.MsgId.MsgChatSendResp, proto.ChatSendResp, this.onChatSendResp, this);
        NetClient.register(proto.MsgId.MsgChatMessagePush, proto.ChatMessagePush, this.onChatMessagePush, this);
        // 2. 订阅会话重置事件以清空历史消息
        EventBus.on(EventConst.SessionResetEvent, this.onSessionReset, this);
    }

    /** 校验并发送房间聊天消息 */
    public async sendRoomChat(rawContent: string): Promise<boolean> {
        // 1. 去除首尾空白并拦截空消息
        const trimmed = rawContent.trim();
        if (!trimmed) {
            return false;
        }
        // 2. 检查字数是否超过全局配置上限，超限时提示用户
        const maxLen = ConfigManager.global().chatMaxContentLen;
        if (trimmed.length > maxLen) {
            await ToastManager.show(`聊天内容超过 ${maxLen} 字上限`, ToastKindConst.Error);
            return false;
        }
        // 3. 发送聊天请求并返回成功标志
        ChatApi.sendRoomMessage(trimmed);
        return true;
    }

    /** 用房间快照中的聊天历史覆盖本地记录并通知刷新 */
    public applySnapshotChats(list?: proto.IChatMessage[] | null): void {
        // 1. 替换本地聊天历史列表并派发更新事件
        ChatModel.replaceHistory(list);
        EventBus.emit(EventConst.ChatUpdatedEvent);
    }

    /** 处理聊天发送响应，失败时弹出错误提示 */
    private async onChatSendResp(resp: proto.ChatSendResp): Promise<void> {
        // 1. 非成功错误码时展示对应的错误提示文案
        if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
        }
    }

    /** 处理服务端广播的新聊天消息推送 */
    private onChatMessagePush(push: proto.ChatMessagePush): void {
        // 1. 追加消息到聊天模型并通知界面刷新
        ChatModel.appendMessage(push.message);
        EventBus.emit(EventConst.ChatUpdatedEvent);
    }

    /** 处理会话重置事件并清空聊天记录 */
    private onSessionReset(): void {
        // 1. 重置本地聊天历史缓存
        ChatModel.reset();
    }
}
