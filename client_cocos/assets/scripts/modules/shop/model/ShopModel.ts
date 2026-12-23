import { ConfigManager } from '../../../config/ConfigManager';
import { NetConst } from '../../../constant/NetConst';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';

export interface ShopItemView {
    shopId: number;
    name: string;
    priceFen: number;
    beans: number;
    dailyLimit: number;
    purchased: number;
    iconKey: string;
}

/**
 * 棋亭商城数据模型（结合服务端货架与 Luban TbShopConfig 兜底字段与 sortOrder 排序）。
 */
export class ShopModel {
    private static day = '';
    private static items: ShopItemView[] = [];

    public static applyShelf(shelf?: proto.IShopShelf | null): void {
        if (!shelf) {
            return;
        }
        this.day = shelf.day || '';
        this.items = (shelf.items ?? [])
            .map((item) => {
                const cfg = ConfigManager.getShop(item.shopId ?? 0);
                return {
                    shopId: item.shopId ?? 0,
                    name: item.name || cfg?.name || '',
                    priceFen: item.priceFen ?? cfg?.priceFen ?? 0,
                    beans: ProtoCodec.toSafeNumber(item.beans ?? cfg?.beans),
                    dailyLimit: item.dailyLimit ?? cfg?.dailyLimit ?? 1,
                    purchased: item.purchased ?? 0,
                    iconKey: item.iconKey || cfg?.iconKey || NetConst.DefaultShopIconKey,
                };
            })
            .sort(
                (a, b) => (ConfigManager.getShop(a.shopId)?.sortOrder ?? 0)
                    - (ConfigManager.getShop(b.shopId)?.sortOrder ?? 0),
            );
    }

    public static getDay(): string {
        return this.day;
    }

    public static getItems(): readonly ShopItemView[] {
        return this.items;
    }

    public static reset(): void {
        this.day = '';
        this.items = [];
    }
}
