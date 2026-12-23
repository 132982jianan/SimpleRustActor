import { EventConst } from '../../../constant/EventConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { EventBus } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { NetClient } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { LoginCtrl } from '../../login/ctrl/LoginCtrl';
import { PlayerCtrl } from '../../player/ctrl/PlayerCtrl';
import { LobbyApi } from '../api/LobbyApi';
import { LobbyModel } from '../model/LobbyModel';

/**
 * 大厅快速匹配控制器：每条协议与事件一对一绑定独立 onXxx 方法。
 */
export class LobbyCtrl {
    private static instance: LobbyCtrl | null = null;

    /** 获取大厅匹配控制器单例 */
    public static getInstance(): LobbyCtrl {
        // 1. 懒加载创建并返回唯一实例
        if (!this.instance) {
            this.instance = new LobbyCtrl();
        }
        return this.instance;
    }

    /** 初始化匹配协议监听与会话重置订阅 */
    public init(): void {
        // 1. 注册开始匹配、取消匹配及匹配成功推送协议
        NetClient.register(proto.MsgId.MsgGomokuMatchStartResp, proto.GomokuMatchStartResp, this.onMatchStartResp, this);
        NetClient.register(proto.MsgId.MsgGomokuMatchCancelResp, proto.GomokuMatchCancelResp, this.onMatchCancelResp, this);
        NetClient.register(proto.MsgId.MsgGomokuMatchSuccessPush, proto.GomokuMatchSuccessPush, this.onMatchSuccessPush, this);
        // 2. 订阅会话重置事件以清空匹配状态
        EventBus.on(EventConst.SessionResetEvent, this.onSessionReset, this);
    }

    /** 发起快速匹配入队请求 */
    public startMatch(): void {
        // 1. 调用匹配协议发送入队请求
        LobbyApi.sendStartMatch();
    }

    /** 发起取消匹配请求 */
    public cancelMatch(): void {
        // 1. 调用匹配协议发送取消请求
        LobbyApi.sendCancelMatch();
    }

    /** 处理开始匹配响应，更新队列状态、金豆余额与提示 */
    private async onMatchStartResp(resp: proto.GomokuMatchStartResp): Promise<void> {
        // 1. 入队成功时标记匹配中、同步队列人数与预扣后金豆并提示等待对手
        if ((resp.code ?? proto.ErrorCode.ErrOk) === proto.ErrorCode.ErrOk) {
            LobbyModel.setMatching(true);
            LobbyModel.setQueueSize(resp.queueSize ?? 1);
            PlayerCtrl.getInstance().applyBeans(ProtoCodec.toSafeNumber(resp.remainBeans));
            EventBus.emit(EventConst.MatchUpdatedEvent);
            await ToastManager.show('已加入五子棋匹配队列，等待对手...', ToastKindConst.Info);
        } else {
            // 2. 入队失败时复位匹配状态并弹出错误原因
            LobbyModel.setMatching(false);
            EventBus.emit(EventConst.MatchUpdatedEvent);
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
        }
    }

    /** 处理取消匹配响应，退还入场豆并刷新匹配状态 */
    private async onMatchCancelResp(resp: proto.GomokuMatchCancelResp): Promise<void> {
        // 1. 先退出匹配中状态并通知界面刷新
        LobbyModel.setMatching(false);
        EventBus.emit(EventConst.MatchUpdatedEvent);
        // 2. 成功时刷新退还后的金豆余额并提示，失败时展示错误码文案
        if ((resp.code ?? proto.ErrorCode.ErrOk) === proto.ErrorCode.ErrOk) {
            PlayerCtrl.getInstance().applyBeans(ProtoCodec.toSafeNumber(resp.remainBeans));
            await ToastManager.show('已取消匹配，入场豆已全额退还', ToastKindConst.Ok);
        } else {
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
        }
    }

    /** 处理匹配成功推送，切换至对局房间界面 */
    private async onMatchSuccessPush(push: proto.GomokuMatchSuccessPush): Promise<void> {
        // 1. 清除匹配中状态并派发匹配更新与匹配成功事件（携带房间 ID）
        LobbyModel.setMatching(false);
        EventBus.emit(EventConst.MatchUpdatedEvent);
        EventBus.emit(EventConst.MatchSuccessEvent, ProtoCodec.toSafeNumber(push.roomId));
        // 2. 切换主界面至房间并弹出对手名称提示
        await LoginCtrl.getInstance().enterRoomScreen();
        await ToastManager.show(`匹配成功！对手：${push.opponentName || ''}`, ToastKindConst.Ok);
    }

    /** 处理会话重置事件并重置大厅模型 */
    private onSessionReset(): void {
        // 1. 清空大厅匹配状态缓存
        LobbyModel.reset();
    }
}
