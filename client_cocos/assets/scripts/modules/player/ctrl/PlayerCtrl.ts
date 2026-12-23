import { EventConst, EventName } from '../../../constant/EventConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { EventBus, EventSubscriber } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { NetClient, NetMessageRouter } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { ClockCtrl } from '../../clock/ctrl/ClockCtrl';
import { PlayerModel } from '../model/PlayerModel';

/**
 * 玩家档案与资产控制器：处理玩家信息推送与逻辑跨天刷新。
 */
export class PlayerCtrl implements NetMessageRouter, EventSubscriber {
    private static instance: PlayerCtrl | null = null;

    public static getInstance(): PlayerCtrl {
        if (!this.instance) {
            this.instance = new PlayerCtrl();
        }
        return this.instance;
    }

    public init(): void {
        NetClient.registerRoute(proto.MsgId.MsgPlayerInfoPush, this);
        NetClient.registerRoute(proto.MsgId.MsgPlayerDayChangedPush, this);
        EventBus.subscribe(EventConst.SessionResetEvent, this);
    }

    public applyPlayerBrief(raw?: proto.IPlayerBrief | null): void {
        if (!raw) {
            return;
        }
        PlayerModel.setPlayer(raw);
        EventBus.emit(EventConst.PlayerUpdatedEvent);
    }

    public applyBeans(remainBeans: number): void {
        PlayerModel.updateBeans(remainBeans);
        EventBus.emit(EventConst.PlayerUpdatedEvent);
    }

    public async onNetMessage(msgId: number, body: Uint8Array): Promise<void> {
        if (msgId === proto.MsgId.MsgPlayerInfoPush) {
            const push = proto.PlayerInfoPush.decode(body);
            this.applyPlayerBrief(push.player);
            return;
        }
        if (msgId === proto.MsgId.MsgPlayerDayChangedPush) {
            const push = proto.PlayerDayChangedPush.decode(body);
            ClockCtrl.getInstance().syncFromServer(ProtoCodec.toSafeNumber(push.serverTime));
            this.applyPlayerBrief(push.player);
            await ToastManager.show('已跨入新的逻辑业务日，每日商城额度已刷新', ToastKindConst.Info);
        }
    }

    public onDomainEvent(eventName: EventName): void {
        if (eventName === EventConst.SessionResetEvent) {
            PlayerModel.reset();
        }
    }
}
