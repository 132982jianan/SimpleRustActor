import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 72 逻辑小时五子棋棋谱回放协议发送接口。
 */
export class ReplayApi {
    /** 发送拉取历史棋谱列表请求 */
    public static sendReplayList(): void {
        // 1. 编码空请求体并发送棋谱列表查询协议
        const body = proto.GomokuReplayListReq.encode(proto.GomokuReplayListReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgGomokuReplayListReq, body);
    }

    /** 发送拉取指定棋谱详细步序动作请求 */
    public static sendReplayPlay(replayId: number): void {
        // 1. 编码目标棋谱 ID 并发送棋谱详情拉取协议
        const body = proto.GomokuReplayPlayReq.encode(
            proto.GomokuReplayPlayReq.create({ replayId }),
        ).finish();
        NetClient.send(proto.MsgId.MsgGomokuReplayPlayReq, body);
    }
}
