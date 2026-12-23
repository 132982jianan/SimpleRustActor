import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 五子棋对局协议发送接口。
 */
export class GomokuApi {
    /** 发送落子坐标请求 */
    public static sendMove(x: number, y: number): void {
        // 1. 编码目标交叉点坐标并发送落子请求
        const body = proto.GomokuMoveReq.encode(
            proto.GomokuMoveReq.create({ x, y }),
        ).finish();
        NetClient.send(proto.MsgId.MsgGomokuMoveReq, body);
    }

    /** 发送认输请求 */
    public static sendResign(): void {
        // 1. 编码空请求体并发送认输协议
        const body = proto.GomokuResignReq.encode(proto.GomokuResignReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgGomokuResignReq, body);
    }

    /** 发送发起求和请求 */
    public static sendDrawOffer(): void {
        // 1. 编码空请求体并发送求和申请协议
        const body = proto.GomokuDrawOfferReq.encode(proto.GomokuDrawOfferReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgGomokuDrawOfferReq, body);
    }

    /** 发送回应求和请求（同意或拒绝） */
    public static sendDrawRespond(accept: boolean): void {
        // 1. 编码是否同意和棋标志并发送回应协议
        const body = proto.GomokuDrawRespondReq.encode(
            proto.GomokuDrawRespondReq.create({ accept }),
        ).finish();
        NetClient.send(proto.MsgId.MsgGomokuDrawRespondReq, body);
    }
}
