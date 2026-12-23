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

    public static parseBrief(raw?: proto.IPlayerBrief | null): PlayerBriefView {
        const globalCfg = ConfigManager.global();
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

    public static setPlayer(raw?: proto.IPlayerBrief | null): void {
        this.brief = raw ? this.parseBrief(raw) : null;
    }

    public static getPlayer(): PlayerBriefView | null {
        return this.brief;
    }

    public static updateBeans(remainBeans: number): void {
        if (this.brief) {
            this.brief.beans = remainBeans;
        }
    }

    public static reset(): void {
        this.brief = null;
    }
}
