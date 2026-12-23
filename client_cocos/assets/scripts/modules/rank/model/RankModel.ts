import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';

export interface RankEntryView {
    rank: number;
    playerId: number;
    nickname: string;
    score: number;
}

/**
 * 全服双维度排行榜数据模型。
 */
export class RankModel {
    private static rankType: number = proto.RankType.RankScore;
    private static entries: RankEntryView[] = [];
    private static myRank = 0;
    private static myScore = 0;

    /** 设置当前展示的排行榜维度 */
    public static setRankType(type: number): void {
        // 1. 更新当前榜单类型
        this.rankType = type;
    }

    /** 将服务端排行榜响应写入本地缓存 */
    public static applyResponse(resp: proto.RankListResp): void {
        // 1. 解析榜单维度与前 N 名条目列表
        this.rankType = resp.rankType ?? proto.RankType.RankScore;
        this.entries = (resp.entries ?? []).map((e) => ({
            rank: e.rank ?? 0,
            playerId: ProtoCodec.toSafeNumber(e.playerId),
            nickname: e.nickname || '',
            score: ProtoCodec.toSafeNumber(e.score),
        }));
        // 2. 保存当前玩家的个人排名与分值
        this.myRank = resp.myRank ?? 0;
        this.myScore = ProtoCodec.toSafeNumber(resp.myScore);
    }

    /** 获取当前选中的榜单类型 */
    public static getRankType(): number {
        // 1. 返回榜单类型枚举值
        return this.rankType;
    }

    /** 获取只读的排行榜条目列表 */
    public static getEntries(): readonly RankEntryView[] {
        // 1. 返回排行条目数组
        return this.entries;
    }

    /** 获取当前玩家的个人排名（0 表示未上榜） */
    public static getMyRank(): number {
        // 1. 返回个人名次
        return this.myRank;
    }

    /** 获取当前玩家在该榜单中的分值 */
    public static getMyScore(): number {
        // 1. 返回个人分值
        return this.myScore;
    }

    /** 重置排行榜状态与缓存条目 */
    public static reset(): void {
        // 1. 恢复默认积分榜维度并清空条目及个人名次
        this.rankType = proto.RankType.RankScore;
        this.entries = [];
        this.myRank = 0;
        this.myScore = 0;
    }
}
