import { EventConst, EventName } from '../../../constant/EventConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { EventBus, EventSubscriber } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { UIManager } from '../../../core/UIManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { NetClient, NetMessageRouter } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { ChatCtrl } from '../../chat/ctrl/ChatCtrl';
import { LoginCtrl } from '../../login/ctrl/LoginCtrl';
import { PlayerModel } from '../../player/model/PlayerModel';
import { GomokuApi } from '../api/GomokuApi';
import { GomokuModel } from '../model/GomokuModel';

/**
 * 五子棋对局核心控制器：管理快照恢复、落子广播、求和协商、掉线重连与终局结算弹窗。
 */
export class GomokuCtrl implements NetMessageRouter, EventSubscriber {
    private static instance: GomokuCtrl | null = null;

    public static getInstance(): GomokuCtrl {
        if (!this.instance) {
            this.instance = new GomokuCtrl();
        }
        return this.instance;
    }

    public init(): void {
        NetClient.registerRoute(proto.MsgId.MsgGomokuRoomSnapshotPush, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuMoveResp, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuMovePush, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuResignResp, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuDrawOfferResp, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuDrawOfferPush, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuDrawRespondResp, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuDrawResultPush, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuPlayerStatusPush, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuGameOverPush, this);

        EventBus.subscribe(EventConst.MatchSuccessEvent, this);
        EventBus.subscribe(EventConst.LoginEnterRoomEvent, this);
        EventBus.subscribe(EventConst.SessionResetEvent, this);
    }

    public async placeStone(x: number, y: number): Promise<void> {
        if (GomokuModel.isFinished()) {
            return;
        }
        if (!GomokuModel.isMyTurn()) {
            await ToastManager.show('尚未轮到你落子', ToastKindConst.Info);
            return;
        }
        if (GomokuModel.getCell(x, y) !== proto.GomokuPieceColor.GomokuPieceNone) {
            return;
        }
        GomokuApi.sendMove(x, y);
    }

    public resign(): void {
        if (GomokuModel.isFinished()) {
            return;
        }
        GomokuApi.sendResign();
    }

    public offerDraw(): void {
        if (GomokuModel.isFinished() || GomokuModel.getPendingDrawOfferBy() > 0) {
            return;
        }
        GomokuApi.sendDrawOffer();
    }

    public respondDraw(accept: boolean): void {
        GomokuApi.sendDrawRespond(accept);
        UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
    }

    public async returnToLobby(): Promise<void> {
        UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
        UIManager.hideWindow(UIWindowConst.GameOverModalUI);
        GomokuModel.clearRoom();
        await LoginCtrl.getInstance().enterLobbyScreen();
    }

    public async onNetMessage(msgId: number, body: Uint8Array): Promise<void> {
        switch (msgId) {
            case proto.MsgId.MsgGomokuRoomSnapshotPush: {
                const snap = proto.GomokuRoomSnapshotPush.decode(body);
                GomokuModel.applySnapshot(snap);
                ChatCtrl.getInstance().applySnapshotChats(snap.recentChats);
                await LoginCtrl.getInstance().enterRoomScreen();
                EventBus.emit(EventConst.RoomUpdatedEvent);
                if (GomokuModel.getIncomingDrawFrom()) {
                    await UIManager.showWindow(UIWindowConst.DrawOfferModalUI);
                } else {
                    UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
                }
                break;
            }
            case proto.MsgId.MsgGomokuMoveResp: {
                const resp = proto.GomokuMoveResp.decode(body);
                if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
                    await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
                }
                break;
            }
            case proto.MsgId.MsgGomokuMovePush: {
                const push = proto.GomokuMovePush.decode(body);
                GomokuModel.applyMove(push);
                UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
                EventBus.emit(EventConst.RoomUpdatedEvent);
                break;
            }
            case proto.MsgId.MsgGomokuResignResp: {
                const resp = proto.GomokuResignResp.decode(body);
                if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
                    await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
                }
                break;
            }
            case proto.MsgId.MsgGomokuDrawOfferResp: {
                const resp = proto.GomokuDrawOfferResp.decode(body);
                if ((resp.code ?? proto.ErrorCode.ErrOk) === proto.ErrorCode.ErrOk) {
                    GomokuModel.setPendingDrawOfferBy(PlayerModel.getPlayer()?.playerId ?? 0);
                    EventBus.emit(EventConst.RoomUpdatedEvent);
                    await ToastManager.show('求和请求已发出，等待对手回应...', ToastKindConst.Info);
                } else {
                    await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
                }
                break;
            }
            case proto.MsgId.MsgGomokuDrawOfferPush: {
                const push = proto.GomokuDrawOfferPush.decode(body);
                GomokuModel.setIncomingDrawOffer(
                    ProtoCodec.toSafeNumber(push.fromPlayerId),
                    push.fromNickname || '',
                );
                EventBus.emit(EventConst.RoomUpdatedEvent);
                await UIManager.showWindow(UIWindowConst.DrawOfferModalUI);
                break;
            }
            case proto.MsgId.MsgGomokuDrawRespondResp: {
                const resp = proto.GomokuDrawRespondResp.decode(body);
                if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
                    await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
                }
                break;
            }
            case proto.MsgId.MsgGomokuDrawResultPush: {
                const push = proto.GomokuDrawResultPush.decode(body);
                GomokuModel.clearDrawOffer();
                UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
                EventBus.emit(EventConst.RoomUpdatedEvent);
                await ToastManager.show(
                    push.accepted ? '双方协议和棋！' : '对手拒绝了求和请求，对局继续',
                    push.accepted ? ToastKindConst.Ok : ToastKindConst.Info,
                );
                break;
            }
            case proto.MsgId.MsgGomokuPlayerStatusPush: {
                const push = proto.GomokuPlayerStatusPush.decode(body);
                const pid = ProtoCodec.toSafeNumber(push.playerId);
                const online = Boolean(push.online);
                GomokuModel.updateSeatOnline(pid, online);
                EventBus.emit(EventConst.RoomUpdatedEvent);
                await ToastManager.show(
                    online ? '对手已重连回到棋局' : '对手暂时离线（对局保留，等待重连）',
                    ToastKindConst.Info,
                );
                break;
            }
            case proto.MsgId.MsgGomokuGameOverPush: {
                const push = proto.GomokuGameOverPush.decode(body);
                GomokuModel.applyGameOver(push);
                UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
                EventBus.emit(EventConst.RoomUpdatedEvent);
                await UIManager.showWindow(UIWindowConst.GameOverModalUI);
                break;
            }
        }
    }

    public onDomainEvent(eventName: EventName, payload?: unknown): void {
        if (eventName === EventConst.MatchSuccessEvent || eventName === EventConst.LoginEnterRoomEvent) {
            const roomId = typeof payload === 'number' ? payload : 0;
            GomokuModel.prepareEnterRoom(roomId);
            EventBus.emit(EventConst.RoomUpdatedEvent);
            return;
        }
        if (eventName === EventConst.SessionResetEvent) {
            GomokuModel.clearRoom();
        }
    }
}
