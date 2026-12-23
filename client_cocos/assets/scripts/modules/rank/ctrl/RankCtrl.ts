import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst, EventName } from '../../../constant/EventConst';
import { NetConst } from '../../../constant/NetConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { EventBus, EventSubscriber } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { UIManager } from '../../../core/UIManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { NetClient, NetMessageRouter } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';
import { RankApi } from '../api/RankApi';
import { RankModel } from '../model/RankModel';

/**
 * 全服双维度排行榜控制器（动态从 Luban TbRankConfig 读取 defaultLimit）。
 */
export class RankCtrl implements NetMessageRouter, EventSubscriber {
    private static instance: RankCtrl | null = null;

    public static getInstance(): RankCtrl {
        if (!this.instance) {
            this.instance = new RankCtrl();
        }
        return this.instance;
    }

    public init(): void {
        NetClient.registerRoute(proto.MsgId.MsgRankListResp, this);
        EventBus.subscribe(EventConst.SessionResetEvent, this);
    }

    public async openRankModal(rankType: number = proto.RankType.RankScore): Promise<void> {
        RankModel.setRankType(rankType);
        await UIManager.showWindow(UIWindowConst.RankModalUI);
        this.fetchRank(rankType);
    }

    public switchRankType(rankType: number): void {
        RankModel.setRankType(rankType);
        EventBus.emit(EventConst.RankUpdatedEvent);
        this.fetchRank(rankType);
    }

    public closeRankModal(): void {
        UIManager.hideWindow(UIWindowConst.RankModalUI);
    }

    public async onNetMessage(msgId: number, body: Uint8Array): Promise<void> {
        if (msgId !== proto.MsgId.MsgRankListResp) {
            return;
        }
        const resp = proto.RankListResp.decode(body);
        if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
            return;
        }
        RankModel.applyResponse(resp);
        EventBus.emit(EventConst.RankUpdatedEvent);
    }

    public onDomainEvent(eventName: EventName): void {
        if (eventName === EventConst.SessionResetEvent) {
            RankModel.reset();
        }
    }

    private fetchRank(rankType: number): void {
        const topN = ConfigManager.getRank(rankType)?.defaultLimit ?? NetConst.DefaultRankLimitFallback;
        RankApi.sendRankList(rankType, topN);
    }
}
