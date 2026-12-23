import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 大厅快速匹配协议发送接口。
 */
export class LobbyApi {
    /** 发送开始五子棋快速匹配请求 */
    public static sendStartMatch(): void {
        // 1. 编码匹配入队请求体并发送到服务端
        const body = proto.GomokuMatchStartReq.encode(proto.GomokuMatchStartReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgGomokuMatchStartReq, body);
    }

    /** 发送取消五子棋快速匹配请求 */
    public static sendCancelMatch(): void {
        // 1. 编码取消匹配请求体并发送到服务端
        const body = proto.GomokuMatchCancelReq.encode(proto.GomokuMatchCancelReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgGomokuMatchCancelReq, body);
    }
}
