import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 五子棋对局协议发送接口。
 */
export class GomokuApi {
    public static sendMove(x: number, y: number): void {
        const body = proto.GomokuMoveReq.encode(
            proto.GomokuMoveReq.create({ x, y }),
        ).finish();
        NetClient.send(proto.MsgId.MsgGomokuMoveReq, body);
    }

    public static sendResign(): void {
        const body = proto.GomokuResignReq.encode(proto.GomokuResignReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgGomokuResignReq, body);
    }

    public static sendDrawOffer(): void {
        const body = proto.GomokuDrawOfferReq.encode(proto.GomokuDrawOfferReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgGomokuDrawOfferReq, body);
    }

    public static sendDrawRespond(accept: boolean): void {
        const body = proto.GomokuDrawRespondReq.encode(
            proto.GomokuDrawRespondReq.create({ accept }),
        ).finish();
        NetClient.send(proto.MsgId.MsgGomokuDrawRespondReq, body);
    }
}
