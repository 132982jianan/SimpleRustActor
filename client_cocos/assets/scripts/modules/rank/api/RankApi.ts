import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 双维度排行榜协议发送接口。
 */
export class RankApi {
    /** 发送指定榜单类型与条数上限的排行榜查询请求 */
    public static sendRankList(rankType: number, topN: number): void {
        // 1. 编码榜单维度与前 N 条参数并发送到服务端
        const body = proto.RankListReq.encode(
            proto.RankListReq.create({ rankType, topN }),
        ).finish();
        NetClient.send(proto.MsgId.MsgRankListReq, body);
    }
}
