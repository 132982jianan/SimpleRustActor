import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 棋亭商城协议发送接口。
 */
export class ShopApi {
    public static sendShopList(): void {
        const body = proto.ShopListReq.encode(proto.ShopListReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgShopListReq, body);
    }

    public static sendShopBuy(
        shopId: number,
        day: string,
        purchased: number,
        priceFen: number,
        beans: number,
    ): void {
        const body = proto.ShopBuyReq.encode(
            proto.ShopBuyReq.create({
                shopId,
                day,
                purchased,
                priceFen,
                beans,
            }),
        ).finish();
        NetClient.send(proto.MsgId.MsgShopBuyReq, body);
    }
}
