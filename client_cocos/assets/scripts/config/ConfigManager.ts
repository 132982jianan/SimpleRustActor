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

    /** 从 resources/config 目录异步加载全部 Luban JSON 配置表 */
    public static async loadAll(): Promise<void> {
        // 1. 已加载过配置表则直接返回
        if (this.tables !== null) {
            return;
        }
        // 2. 加载配置目录下的全部 JsonAsset 资源
        const assets = await ResourceLoader.loadDir<JsonAsset>(ResPathConst.ConfigDir, JsonAsset);
        // 3. 以小写文件名为键构建内存 JSON 映射表
        const jsonMap = new Map<string, unknown>();
        for (const asset of assets) {
            jsonMap.set(asset.name.toLowerCase(), asset.json);
        }
        // 4. 基于内存映射实例化 Luban Tables
        this.loadFromMap(jsonMap);
    }

    /** 供离线自动化测试直接注入内存 JSON 映射初始化 Tables */
    public static loadFromMap(jsonMap: ReadonlyMap<string, unknown>): void {
        // 1. 通过表名查找回调构造 Luban Tables 实例
        this.tables = new Tables((file: string) => {
            const data = jsonMap.get(file.toLowerCase());
            if (data === undefined) {
                throw new Error(`未找到 Cocos Luban 配置表数据: ${file}`);
            }
            return data;
        });
    }

    /** 校验配置表是否已初始化并返回 Tables 实例 */
    private static ensureLoaded(): Tables {
        // 1. 未初始化时抛出明确错误提示
        if (this.tables === null) {
            throw new Error('ConfigManager 尚未初始化，请先 await ConfigManager.loadAll()');
        }
        // 2. 返回已缓存的配置总表对象
        return this.tables;
    }

    /** 获取全局单例配置表数据 */
    public static global(): GlobalConfig {
        // 1. 读取全局配置表唯一记录
        return this.ensureLoaded().TbGlobalConfig.getData();
    }

    /** 获取全部段位配置列表副本 */
    public static getRankList(): RankConfig[] {
        // 1. 复制段位表数据列表以防外部误改
        return [...this.ensureLoaded().TbRankConfig.getDataList()];
    }

    /** 按段位 ID 查询对应段位配置 */
    public static getRank(rankId: number): RankConfig | undefined {
        // 1. 从段位表中按主键检索配置
        return this.ensureLoaded().TbRankConfig.get(rankId);
    }

    /** 获取按 sortOrder 升序排列的商城商品配置列表 */
    public static getShopList(): ShopConfig[] {
        // 1. 复制商品配置列表并按 sortOrder 升序排序返回
        return [...this.ensureLoaded().TbShopConfig.getDataList()].sort(
            (a, b) => a.sortOrder - b.sortOrder,
        );
    }

    /** 按商品 ID 查询对应商城商品配置 */
    public static getShop(shopId: number): ShopConfig | undefined {
        // 1. 从商城配置表中按主键检索商品
        return this.ensureLoaded().TbShopConfig.get(shopId);
    }

    /** 获取商城免费领取档位的欢乐豆数量（缺失时回退默认值） */
    public static getFreeShopBeans(): number {
        // 1. 在商品列表中查找价格为 0 的免费商品档位
        const freeItem = this.getShopList().find((item) => item.priceFen === 0);
        // 2. 返回该档位赠送豆数，未配置时使用常量兜底值
        return freeItem?.beans ?? NetConst.DefaultFreeBeansFallback;
    }
}
