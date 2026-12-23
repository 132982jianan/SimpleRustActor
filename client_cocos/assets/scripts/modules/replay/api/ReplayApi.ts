import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 72 逻辑小时五子棋棋谱回放协议发送接口。
 */
export class ReplayApi {
    public static sendReplayList(): void {
        const body = proto.GomokuReplayListReq.encode(proto.GomokuReplayListReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgGomokuReplayListReq, body);
    }

    public static sendReplayPlay(replayId: number): void {
        const body = proto.GomokuReplayPlayReq.encode(
            proto.GomokuReplayPlayReq.create({ replayId }),
        ).finish();
        NetClient.send(proto.MsgId.MsgGomokuReplayPlayReq, body);
    }
}
