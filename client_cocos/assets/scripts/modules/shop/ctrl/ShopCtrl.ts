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
import { ShopApi } from '../api/ShopApi';
import { ShopItemView, ShopModel } from '../model/ShopModel';

/**
 * 棋亭商城控制器。
 */
export class ShopCtrl implements NetMessageRouter, EventSubscriber {
    private static instance: ShopCtrl | null = null;

    public static getInstance(): ShopCtrl {
        if (!this.instance) {
            this.instance = new ShopCtrl();
        }
        return this.instance;
    }

    public init(): void {
        NetClient.registerRoute(proto.MsgId.MsgShopShelfPush, this);
        NetClient.registerRoute(proto.MsgId.MsgShopListResp, this);
        NetClient.registerRoute(proto.MsgId.MsgShopBuyResp, this);
        EventBus.subscribe(EventConst.SessionResetEvent, this);
    }

    public async openShopModal(): Promise<void> {
        await UIManager.showWindow(UIWindowConst.ShopModalUI);
        ShopApi.sendShopList();
    }

    public closeShopModal(): void {
        UIManager.hideWindow(UIWindowConst.ShopModalUI);
    }

    public buyItem(item: ShopItemView): void {
        ShopApi.sendShopBuy(
            item.shopId,
            ShopModel.getDay(),
            item.purchased,
            item.priceFen,
            item.beans,
        );
    }

    public async onNetMessage(msgId: number, body: Uint8Array): Promise<void> {
        switch (msgId) {
            case proto.MsgId.MsgShopShelfPush: {
                const push = proto.ShopShelfPush.decode(body);
                ShopModel.applyShelf(push.shelf);
                EventBus.emit(EventConst.ShopUpdatedEvent);
                break;
            }
            case proto.MsgId.MsgShopListResp: {
                const resp = proto.ShopListResp.decode(body);
                if ((resp.code ?? proto.ErrorCode.ErrOk) === proto.ErrorCode.ErrOk) {
                    ShopModel.applyShelf(resp.shelf);
                    EventBus.emit(EventConst.ShopUpdatedEvent);
                } else {
                    await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
                }
                break;
            }
            case proto.MsgId.MsgShopBuyResp: {
                const resp = proto.ShopBuyResp.decode(body);
                ShopModel.applyShelf(resp.shelf);
                EventBus.emit(EventConst.ShopUpdatedEvent);
                if ((resp.code ?? proto.ErrorCode.ErrOk) === proto.ErrorCode.ErrOk) {
                    const added = ProtoCodec.toSafeNumber(resp.addedBeans);
                    await ToastManager.show(`领取/购买成功！到账 +${added} 欢乐豆`, ToastKindConst.Ok);
                } else {
                    await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
                }
                break;
            }
        }
    }

    public onDomainEvent(eventName: EventName): void {
        if (eventName === EventConst.SessionResetEvent) {
            ShopModel.reset();
        }
    }
}
