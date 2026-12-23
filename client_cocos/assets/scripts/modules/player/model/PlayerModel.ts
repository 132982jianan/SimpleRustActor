import { ConfigManager } from '../../../config/ConfigManager';
import { NetConst } from '../../../constant/NetConst';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';

export interface PlayerBriefView {
    playerId: number;
    nickname: string;
    score: number;
    beans: number;
    online: boolean;
    wins: number;
    losses: number;
    draws: number;
    sectorId: number;
}

/**
 * 玩家档案与资产数据模型。
 */
export class PlayerModel {
    private static brief: PlayerBriefView | null = null;

    /** 将协议层玩家简要数据解析为视图模型并补全默认配置值 */
    public static parseBrief(raw?: proto.IPlayerBrief | null): PlayerBriefView {
        // 1. 读取全局配置以获取初始积分和默认区服兜底值
        const globalCfg = ConfigManager.global();
        // 2. 组装标准化的玩家视图数据对象
        return {
            playerId: ProtoCodec.toSafeNumber(raw?.playerId),
            nickname: raw?.nickname || NetConst.DefaultNicknameFallback,
            score: raw?.score ?? globalCfg.initScore,
            beans: ProtoCodec.toSafeNumber(raw?.beans),
            online: raw?.online ?? true,
            wins: raw?.gomokuStats?.wins ?? 0,
            losses: raw?.gomokuStats?.losses ?? 0,
            draws: raw?.gomokuStats?.draws ?? 0,
            sectorId: raw?.sectorId ?? globalCfg.defaultSectorId,
        };
    }

    /** 设置当前登录玩家的简要档案缓存 */
    public static setPlayer(raw?: proto.IPlayerBrief | null): void {
        // 1. 有效数据解析后缓存，否则置空
        this.brief = raw ? this.parseBrief(raw) : null;
    }

    /** 获取当前缓存的玩家简要档案 */
    public static getPlayer(): PlayerBriefView | null {
        // 1. 返回玩家视图对象或 null
        return this.brief;
    }

    /** 更新缓存中的玩家金豆余额 */
    public static updateBeans(remainBeans: number): void {
        // 1. 存在已登录玩家档案时同步最新金豆值
        if (this.brief) {
            this.brief.beans = remainBeans;
        }
    }

    /** 清空本地玩家档案缓存 */
    public static reset(): void {
        // 1. 置空玩家档案引用
        this.brief = null;
    }
}
