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

    public static async load<T extends Asset>(path: string, type: AssetCtor<T>): Promise<T> {
        const cached = resources.get(path, type);
        if (cached) {
            return cached;
        }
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

    public static async loadDir<T extends Asset>(dir: string, type: AssetCtor<T>): Promise<T[]> {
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

    public static async loadSpriteFrame(path: string): Promise<SpriteFrame> {
        const hit = this.spriteCache.get(path);
        if (hit && hit.isValid) {
            return hit;
        }
        const frame = await this.load(path, SpriteFrame);
        this.spriteCache.set(path, frame);
        return frame;
    }

    public static async preloadCommonSprites(): Promise<void> {
        const paths = [
            ResPathConst.SpriteWhiteSquare,
            ResPathConst.SpriteRoundedRect,
            ResPathConst.SpriteRoundedPill,
            ResPathConst.SpriteStoneBlack,
            ResPathConst.SpriteStoneWhite,
            ResPathConst.SpriteLastMoveDot,
            ResPathConst.SpriteGobanBoard,
        ];
        await Promise.all(paths.map((p) => this.loadSpriteFrame(p)));
    }

    public static getCachedSpriteFrame(path: string): SpriteFrame | null {
        const hit = this.spriteCache.get(path);
        return hit && hit.isValid ? hit : null;
    }

    public static async instantiatePrefab(windowName: string): Promise<Node> {
        const fullPath = `${ResPathConst.PrefabDirPrefix}${windowName}`;
        const prefab = await this.load(fullPath, Prefab);
        return instantiate(prefab);
    }
}
