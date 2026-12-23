import { EventConst, EventName } from '../../../constant/EventConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { EventBus, EventSubscriber } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { NetClient, NetMessageRouter } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { LoginCtrl } from '../../login/ctrl/LoginCtrl';
import { PlayerCtrl } from '../../player/ctrl/PlayerCtrl';
import { LobbyApi } from '../api/LobbyApi';
import { LobbyModel } from '../model/LobbyModel';

/**
 * 大厅快速匹配控制器：处理入队扣豆、取消退豆与匹配成功切房。
 */
export class LobbyCtrl implements NetMessageRouter, EventSubscriber {
    private static instance: LobbyCtrl | null = null;

    public static getInstance(): LobbyCtrl {
        if (!this.instance) {
            this.instance = new LobbyCtrl();
        }
        return this.instance;
    }

    public init(): void {
        NetClient.registerRoute(proto.MsgId.MsgGomokuMatchStartResp, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuMatchCancelResp, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuMatchSuccessPush, this);
        EventBus.subscribe(EventConst.SessionResetEvent, this);
    }

    public startMatch(): void {
        LobbyApi.sendStartMatch();
    }

    public cancelMatch(): void {
        LobbyApi.sendCancelMatch();
    }

    public async onNetMessage(msgId: number, body: Uint8Array): Promise<void> {
        switch (msgId) {
            case proto.MsgId.MsgGomokuMatchStartResp: {
                const resp = proto.GomokuMatchStartResp.decode(body);
                if ((resp.code ?? proto.ErrorCode.ErrOk) === proto.ErrorCode.ErrOk) {
                    LobbyModel.setMatching(true);
                    LobbyModel.setQueueSize(resp.queueSize ?? 1);
                    PlayerCtrl.getInstance().applyBeans(ProtoCodec.toSafeNumber(resp.remainBeans));
                    EventBus.emit(EventConst.MatchUpdatedEvent);
                    await ToastManager.show('已加入五子棋匹配队列，等待对手...', ToastKindConst.Info);
                } else {
                    LobbyModel.setMatching(false);
                    EventBus.emit(EventConst.MatchUpdatedEvent);
                    await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
                }
                break;
            }
            case proto.MsgId.MsgGomokuMatchCancelResp: {
                const resp = proto.GomokuMatchCancelResp.decode(body);
                LobbyModel.setMatching(false);
                EventBus.emit(EventConst.MatchUpdatedEvent);
                if ((resp.code ?? proto.ErrorCode.ErrOk) === proto.ErrorCode.ErrOk) {
                    PlayerCtrl.getInstance().applyBeans(ProtoCodec.toSafeNumber(resp.remainBeans));
                    await ToastManager.show('已取消匹配，入场豆已全额退还', ToastKindConst.Ok);
                } else {
                    await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
                }
                break;
            }
            case proto.MsgId.MsgGomokuMatchSuccessPush: {
                const push = proto.GomokuMatchSuccessPush.decode(body);
                LobbyModel.setMatching(false);
                EventBus.emit(EventConst.MatchUpdatedEvent);
                EventBus.emit(EventConst.MatchSuccessEvent, ProtoCodec.toSafeNumber(push.roomId));
                await LoginCtrl.getInstance().enterRoomScreen();
                await ToastManager.show(`匹配成功！对手：${push.opponentName || ''}`, ToastKindConst.Ok);
                break;
            }
        }
    }

    public onDomainEvent(eventName: EventName): void {
        if (eventName === EventConst.SessionResetEvent) {
            LobbyModel.reset();
        }
    }
}
