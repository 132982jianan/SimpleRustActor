import { JsonAsset } from 'cc';
import { NetConst } from '../constant/NetConst';
import { ResPathConst } from '../constant/ResPathConst';
import { ResourceLoader } from '../core/ResourceLoader';
import { GlobalConfig, RankConfig, ShopConfig, Tables } from './gen/schema';

/**
 * Luban 4.11 只读客户端配置表总管（启动阶段通过 async/await 从 resources/config 统一加载）。
 */
export class ConfigManager {
    private static tables: Tables | null = null;

    public static async loadAll(): Promise<void> {
        if (this.tables !== null) {
            return;
        }
        const assets = await ResourceLoader.loadDir<JsonAsset>(ResPathConst.ConfigDir, JsonAsset);
        const jsonMap = new Map<string, unknown>();
        for (const asset of assets) {
            jsonMap.set(asset.name.toLowerCase(), asset.json);
        }
        this.loadFromMap(jsonMap);
    }

    /**
     * 供离线自动化测试直接注入内存 JSON 映射初始化 Tables。
     */
    public static loadFromMap(jsonMap: ReadonlyMap<string, unknown>): void {
        this.tables = new Tables((file: string) => {
            const data = jsonMap.get(file.toLowerCase());
            if (data === undefined) {
                throw new Error(`未找到 Cocos Luban 配置表数据: ${file}`);
            }
            return data;
        });
    }

    private static ensureLoaded(): Tables {
        if (this.tables === null) {
            throw new Error('ConfigManager 尚未初始化，请先 await ConfigManager.loadAll()');
        }
        return this.tables;
    }

    public static global(): GlobalConfig {
        return this.ensureLoaded().TbGlobalConfig.getData();
    }

    public static getRankList(): RankConfig[] {
        return [...this.ensureLoaded().TbRankConfig.getDataList()];
    }

    public static getRank(rankId: number): RankConfig | undefined {
        return this.ensureLoaded().TbRankConfig.get(rankId);
    }

    public static getShopList(): ShopConfig[] {
        return [...this.ensureLoaded().TbShopConfig.getDataList()].sort(
            (a, b) => a.sortOrder - b.sortOrder,
        );
    }

    public static getShop(shopId: number): ShopConfig | undefined {
        return this.ensureLoaded().TbShopConfig.get(shopId);
    }

    public static getFreeShopBeans(): number {
        const freeItem = this.getShopList().find((item) => item.priceFen === 0);
        return freeItem?.beans ?? NetConst.DefaultFreeBeansFallback;
    }
}
