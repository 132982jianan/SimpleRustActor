import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 登录与选服协议发送接口。
 */
export class LoginApi {
    public static sendAccountLogin(loginName: string): void {
        const body = proto.AccountLoginReq.encode(
            proto.AccountLoginReq.create({
                loginType: proto.LoginType.LoginDebug,
                loginName,
                token: '',
            }),
        ).finish();
        NetClient.send(proto.MsgId.MsgAccountLoginReq, body);
    }

    public static sendSectorList(): void {
        const body = proto.SectorListReq.encode(proto.SectorListReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgSectorListReq, body);
    }

    public static sendPlayerLogin(sectorId: number): void {
        const body = proto.PlayerLoginReq.encode(
            proto.PlayerLoginReq.create({ sectorId }),
        ).finish();
        NetClient.send(proto.MsgId.MsgPlayerLoginReq, body);
    }
}
