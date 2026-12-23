import { EventConst, EventName } from '../../../constant/EventConst';
import { NetConst } from '../../../constant/NetConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { EventBus, EventSubscriber } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { NetClient, NetMessageRouter } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { ClockModel } from '../model/ClockModel';

/**
 * 分布式逻辑时钟控制器：处理心跳回包与 GM 调时同步推送，并按 1 秒周期刷新展示。
 */
export class ClockCtrl implements NetMessageRouter, EventSubscriber {
    private static instance: ClockCtrl | null = null;
    private elapsedSec = 0;

    public static getInstance(): ClockCtrl {
        if (!this.instance) {
            this.instance = new ClockCtrl();
        }
        return this.instance;
    }

    public init(): void {
        NetClient.registerRoute(proto.MsgId.MsgHeartBeatResp, this);
        NetClient.registerRoute(proto.MsgId.MsgGameTimeSyncPush, this);
        EventBus.subscribe(EventConst.SessionResetEvent, this);
    }

    public tick(dt: number): void {
        this.elapsedSec += dt;
        if (this.elapsedSec < NetConst.ClockRefreshIntervalSec) {
            return;
        }
        this.elapsedSec = 0;
        ClockModel.refreshNow();
        EventBus.emit(EventConst.ClockUpdatedEvent);
    }

    public syncFromServer(serverMs: number): void {
        if (serverMs <= 0) {
            return;
        }
        ClockModel.syncServerTime(serverMs);
        EventBus.emit(EventConst.ClockUpdatedEvent);
    }

    public async onNetMessage(msgId: number, body: Uint8Array): Promise<void> {
        if (msgId === proto.MsgId.MsgHeartBeatResp) {
            const resp = proto.HeartBeatResp.decode(body);
            this.syncFromServer(ProtoCodec.toSafeNumber(resp.serverTime));
            return;
        }
        if (msgId === proto.MsgId.MsgGameTimeSyncPush) {
            const push = proto.GameTimeSyncPush.decode(body);
            this.syncFromServer(ProtoCodec.toSafeNumber(push.serverTime));
            await ToastManager.show('服务端逻辑时钟已同步更新', ToastKindConst.Info);
        }
    }

    public onDomainEvent(eventName: EventName): void {
        if (eventName === EventConst.SessionResetEvent) {
            this.elapsedSec = 0;
            ClockModel.reset();
        }
    }
}
