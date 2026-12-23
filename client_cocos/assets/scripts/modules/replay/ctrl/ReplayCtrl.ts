import { EventConst, EventName } from '../../../constant/EventConst';
import { NetConst } from '../../../constant/NetConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { EventBus, EventSubscriber } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { UIManager } from '../../../core/UIManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { NetClient, NetMessageRouter } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { ReplayApi } from '../api/ReplayApi';
import { ReplayModel } from '../model/ReplayModel';

/**
 * 72 逻辑小时棋谱回放控制器（由 GameApp.update(dt) 驱动 0.6s 自动步进，零 setInterval 回调）。
 */
export class ReplayCtrl implements NetMessageRouter, EventSubscriber {
    private static instance: ReplayCtrl | null = null;
    private playElapsedSec = 0;

    public static getInstance(): ReplayCtrl {
        if (!this.instance) {
            this.instance = new ReplayCtrl();
        }
        return this.instance;
    }

    public init(): void {
        NetClient.registerRoute(proto.MsgId.MsgGomokuReplayListResp, this);
        NetClient.registerRoute(proto.MsgId.MsgGomokuReplayPlayResp, this);
        EventBus.subscribe(EventConst.SessionResetEvent, this);
    }

    public async openReplayModal(): Promise<void> {
        ReplayModel.clearSelection();
        this.playElapsedSec = 0;
        await UIManager.showWindow(UIWindowConst.ReplayModalUI);
        ReplayApi.sendReplayList();
    }

    public closeReplayModal(): void {
        ReplayModel.setPlaying(false);
        this.playElapsedSec = 0;
        UIManager.hideWindow(UIWindowConst.ReplayModalUI);
    }

    public loadReplay(replayId: number): void {
        ReplayModel.setPlaying(false);
        this.playElapsedSec = 0;
        ReplayApi.sendReplayPlay(replayId);
    }

    public jumpToStart(): void {
        ReplayModel.setPlaying(false);
        ReplayModel.setCursor(0);
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    public stepPrev(): void {
        ReplayModel.setPlaying(false);
        ReplayModel.setCursor(ReplayModel.getCursor() - 1);
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    public stepNext(): void {
        ReplayModel.setPlaying(false);
        ReplayModel.setCursor(ReplayModel.getCursor() + 1);
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    public jumpToEnd(): void {
        ReplayModel.setPlaying(false);
        ReplayModel.setCursor(ReplayModel.getActions().length);
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    public toggleAutoPlay(): void {
        const nextPlaying = !ReplayModel.isPlaying();
        ReplayModel.setPlaying(nextPlaying);
        this.playElapsedSec = 0;
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    public tick(dt: number): void {
        if (!ReplayModel.isPlaying()) {
            return;
        }
        this.playElapsedSec += dt;
        if (this.playElapsedSec < NetConst.ReplayAutoPlayIntervalSec) {
            return;
        }
        this.playElapsedSec = 0;
        ReplayModel.setCursor(ReplayModel.getCursor() + 1);
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    public async onNetMessage(msgId: number, body: Uint8Array): Promise<void> {
        if (msgId === proto.MsgId.MsgGomokuReplayListResp) {
            const resp = proto.GomokuReplayListResp.decode(body);
            if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
                await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
                return;
            }
            ReplayModel.applyList(resp.games);
            EventBus.emit(EventConst.ReplayListUpdatedEvent);
            return;
        }
        if (msgId === proto.MsgId.MsgGomokuReplayPlayResp) {
            const resp = proto.GomokuReplayPlayResp.decode(body);
            if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
                await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
                return;
            }
            const rid = ProtoCodec.toSafeNumber(resp.replayId);
            ReplayModel.applyActions(rid, resp.actions);
            EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
        }
    }

    public onDomainEvent(eventName: EventName): void {
        if (eventName === EventConst.SessionResetEvent) {
            this.playElapsedSec = 0;
            ReplayModel.reset();
        }
    }
}
