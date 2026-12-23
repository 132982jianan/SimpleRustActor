import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 大厅快速匹配协议发送接口。
 */
export class LobbyApi {
    public static sendStartMatch(): void {
        const body = proto.GomokuMatchStartReq.encode(proto.GomokuMatchStartReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgGomokuMatchStartReq, body);
    }

    public static sendCancelMatch(): void {
        const body = proto.GomokuMatchCancelReq.encode(proto.GomokuMatchCancelReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgGomokuMatchCancelReq, body);
    }
}
