import { EventConst } from '../../../constant/EventConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { EventBus } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { UIManager } from '../../../core/UIManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { NetClient } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { ShopApi } from '../api/ShopApi';
import { ShopItemView, ShopModel } from '../model/ShopModel';

/**
 * 棋亭商城控制器：每条协议与事件一对一绑定独立 onXxx 方法。
 */
export class ShopCtrl {
    private static instance: ShopCtrl | null = null;

    /** 获取商城控制器单例 */
    public static getInstance(): ShopCtrl {
        // 1. 懒加载创建并返回唯一实例
        if (!this.instance) {
            this.instance = new ShopCtrl();
        }
        return this.instance;
    }

    /** 初始化商城协议监听与会话重置订阅 */
    public init(): void {
        // 1. 注册货架主动推送、列表回包与购买回包协议
        NetClient.register(proto.MsgId.MsgShopShelfPush, proto.ShopShelfPush, this.onShopShelfPush, this);
        NetClient.register(proto.MsgId.MsgShopListResp, proto.ShopListResp, this.onShopListResp, this);
        NetClient.register(proto.MsgId.MsgShopBuyResp, proto.ShopBuyResp, this.onShopBuyResp, this);
        // 2. 订阅会话重置事件以清空货架缓存
        EventBus.on(EventConst.SessionResetEvent, this.onSessionReset, this);
    }

    /** 打开商城弹窗并向服务端拉取最新货架数据 */
    public async openShopModal(): Promise<void> {
        // 1. 展示商城弹窗并发送货架拉取请求
        await UIManager.showWindow(UIWindowConst.ShopModalUI);
        ShopApi.sendShopList();
    }

    /** 关闭商城弹窗 */
    public closeShopModal(): void {
        // 1. 隐藏商城模态窗口
        UIManager.hideWindow(UIWindowConst.ShopModalUI);
    }

    /** 发起指定商品的领取或模拟购买请求 */
    public buyItem(item: ShopItemView): void {
        // 1. 携带当前逻辑业务日及商品快照信息发送购买协议
        ShopApi.sendShopBuy(
            item.shopId,
            ShopModel.getDay(),
            item.purchased,
            item.priceFen,
            item.beans,
        );
    }

    /** 处理服务端主动下发的商城货架更新推送 */
    private onShopShelfPush(push: proto.ShopShelfPush): void {
        // 1. 更新商城模型货架数据并通知界面刷新
        ShopModel.applyShelf(push.shelf);
        EventBus.emit(EventConst.ShopUpdatedEvent);
    }

    /** 处理商城列表拉取响应 */
    private async onShopListResp(resp: proto.ShopListResp): Promise<void> {
        // 1. 成功时写入货架数据并广播更新事件，失败时弹出错误提示
        if ((resp.code ?? proto.ErrorCode.ErrOk) === proto.ErrorCode.ErrOk) {
            ShopModel.applyShelf(resp.shelf);
            EventBus.emit(EventConst.ShopUpdatedEvent);
        } else {
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
        }
    }

    /** 处理商品购买/领取响应，同步最新货架并提示到账或失败原因 */
    private async onShopBuyResp(resp: proto.ShopBuyResp): Promise<void> {
        // 1. 无论成败先同步回包携带的最新货架快照并刷新界面
        ShopModel.applyShelf(resp.shelf);
        EventBus.emit(EventConst.ShopUpdatedEvent);
        // 2. 购买成功时提示到账金豆数，失败时弹出错误原因
        if ((resp.code ?? proto.ErrorCode.ErrOk) === proto.ErrorCode.ErrOk) {
            const added = ProtoCodec.toSafeNumber(resp.addedBeans);
            await ToastManager.show(`领取/购买成功！到账 +${added} 欢乐豆`, ToastKindConst.Ok);
        } else {
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
        }
    }

    /** 处理会话重置事件并清空商城模型 */
    private onSessionReset(): void {
        // 1. 重置本地商城货架数据
        ShopModel.reset();
    }
}
