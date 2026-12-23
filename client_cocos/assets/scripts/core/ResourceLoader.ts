import { Asset, Constructor, instantiate, Node, Prefab, resources, SpriteFrame } from 'cc';
import { ResPathConst } from '../constant/ResPathConst';

type AssetCtor<T extends Asset> = Constructor<T>;

/**
 * Cocos resources 统一异步加载器：
 * 全项目仅在此底座类内将引擎回调式 resources.load/loadDir 转换为 Promise，
 * 业务层与框架层一律通过 async / await 调用，彻底消除业务回调。
 */
export class ResourceLoader {
    private static readonly spriteCache = new Map<string, SpriteFrame>();

    /** 异步加载 resources 下的单个指定类型资源（优先命中引擎缓存） */
    public static async load<T extends Asset>(path: string, type: AssetCtor<T>): Promise<T> {
        // 1. 优先尝试从 Cocos resources 内存缓存中命中
        const cached = resources.get(path, type);
        if (cached) {
            return cached;
        }
        // 2. 缓存未命中时将回调式 resources.load 封装为 Promise 执行
        return await new Promise<T>((resolve, reject) => {
            resources.load(path, type, (err, asset) => {
                if (err || !asset) {
                    reject(err ?? new Error(`加载资源失败: ${path}`));
                    return;
                }
                resolve(asset);
            });
        });
    }

    /** 异步加载 resources 指定目录下的全部同类型资源 */
    public static async loadDir<T extends Asset>(dir: string, type: AssetCtor<T>): Promise<T[]> {
        // 1. 将回调式 resources.loadDir 封装为 Promise 返回目录资源数组
        return await new Promise<T[]>((resolve, reject) => {
            resources.loadDir(dir, type, (err, assets) => {
                if (err || !assets) {
                    reject(err ?? new Error(`加载资源目录失败: ${dir}`));
                    return;
                }
                resolve(assets);
            });
        });
    }

    /** 异步加载并缓存指定路径的 SpriteFrame 精灵帧 */
    public static async loadSpriteFrame(path: string): Promise<SpriteFrame> {
        // 1. 命中有效精灵帧缓存时直接返回
        const hit = this.spriteCache.get(path);
        if (hit && hit.isValid) {
            return hit;
        }
        // 2. 异步加载 SpriteFrame 资源并写入本地缓存表
        const frame = await this.load(path, SpriteFrame);
        this.spriteCache.set(path, frame);
        // 3. 返回加载完成的精灵帧
        return frame;
    }

    /** 并发预加载全局高频复用的基础图元与棋盘棋子精灵帧 */
    public static async preloadCommonSprites(): Promise<void> {
        // 1. 汇总启动阶段需要预热的公共图元路径列表
        const paths = [
            ResPathConst.SpriteWhiteSquare,
            ResPathConst.SpriteRoundedRect,
            ResPathConst.SpriteRoundedPill,
            ResPathConst.SpriteStoneBlack,
            ResPathConst.SpriteStoneWhite,
            ResPathConst.SpriteLastMoveDot,
            ResPathConst.SpriteGobanBoard,
        ];
        // 2. 并行加载并缓存全部公共精灵帧
        await Promise.all(paths.map((p) => this.loadSpriteFrame(p)));
    }

    /** 同步读取已预加载缓存中的有效 SpriteFrame（未命中返回 null） */
    public static getCachedSpriteFrame(path: string): SpriteFrame | null {
        // 1. 从本地精灵缓存查找并校验资源有效性
        const hit = this.spriteCache.get(path);
        return hit && hit.isValid ? hit : null;
    }

    /** 按窗口名称异步加载对应预制体并实例化为场景节点 */
    public static async instantiatePrefab(windowName: string): Promise<Node> {
        // 1. 拼接预制体在 resources 下的完整路径
        const fullPath = `${ResPathConst.PrefabDirPrefix}${windowName}`;
        // 2. 异步加载 Prefab 资产
        const prefab = await this.load(fullPath, Prefab);
        // 3. 实例化并返回新的节点树
        return instantiate(prefab);
    }
}
