import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 双维度排行榜协议发送接口。
 */
export class RankApi {
    public static sendRankList(rankType: number, topN: number): void {
        const body = proto.RankListReq.encode(
            proto.RankListReq.create({ rankType, topN }),
        ).finish();
        NetClient.send(proto.MsgId.MsgRankListReq, body);
    }
}
