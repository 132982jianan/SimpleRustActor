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

    public static setRankType(type: number): void {
        this.rankType = type;
    }

    public static applyResponse(resp: proto.RankListResp): void {
        this.rankType = resp.rankType ?? proto.RankType.RankScore;
        this.entries = (resp.entries ?? []).map((e) => ({
            rank: e.rank ?? 0,
            playerId: ProtoCodec.toSafeNumber(e.playerId),
            nickname: e.nickname || '',
            score: ProtoCodec.toSafeNumber(e.score),
        }));
        this.myRank = resp.myRank ?? 0;
        this.myScore = ProtoCodec.toSafeNumber(resp.myScore);
    }

    public static getRankType(): number {
        return this.rankType;
    }

    public static getEntries(): readonly RankEntryView[] {
        return this.entries;
    }

    public static getMyRank(): number {
        return this.myRank;
    }

    public static getMyScore(): number {
        return this.myScore;
    }

    public static reset(): void {
        this.rankType = proto.RankType.RankScore;
        this.entries = [];
        this.myRank = 0;
        this.myScore = 0;
    }
}
