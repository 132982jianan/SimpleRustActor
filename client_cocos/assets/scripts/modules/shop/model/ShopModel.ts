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

    /** 应用服务端货架数据，结合配置表兜底字段并按排序权重排列 */
    public static applyShelf(shelf?: proto.IShopShelf | null): void {
        // 1. 过滤空货架快照并保存当前逻辑业务日
        if (!shelf) {
            return;
        }
        this.day = shelf.day || '';
        // 2. 合并服务端数据与 Luban 配置兜底字段，并按 sortOrder 升序排序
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

    /** 获取当前货架所属的逻辑业务日字符串 */
    public static getDay(): string {
        // 1. 返回业务日字符串
        return this.day;
    }

    /** 获取只读的商城商品视图列表 */
    public static getItems(): readonly ShopItemView[] {
        // 1. 返回商品数组
        return this.items;
    }

    /** 清空本地商城货架数据 */
    public static reset(): void {
        // 1. 重置业务日与商品列表
        this.day = '';
        this.items = [];
    }
}
