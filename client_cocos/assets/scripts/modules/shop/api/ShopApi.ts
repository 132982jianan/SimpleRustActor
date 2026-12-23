import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 棋亭商城协议发送接口。
 */
export class ShopApi {
    /** 发送拉取商城货架列表请求 */
    public static sendShopList(): void {
        // 1. 编码空请求体并发送商城列表查询协议
        const body = proto.ShopListReq.encode(proto.ShopListReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgShopListReq, body);
    }

    /** 发送商品领取/购买请求（携带业务日与商品快照校验字段） */
    public static sendShopBuy(
        shopId: number,
        day: string,
        purchased: number,
        priceFen: number,
        beans: number,
    ): void {
        // 1. 构造包含商品 ID、逻辑业务日、已购次数、价格与金豆数的购买请求
        const body = proto.ShopBuyReq.encode(
            proto.ShopBuyReq.create({
                shopId,
                day,
                purchased,
                priceFen,
                beans,
            }),
        ).finish();
        // 2. 通过网络客户端发送购买协议
        NetClient.send(proto.MsgId.MsgShopBuyReq, body);
    }
}
