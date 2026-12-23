import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 登录与选服协议发送接口。
 */
export class LoginApi {
    /** 发送调试账号登录请求 */
    public static sendAccountLogin(loginName: string): void {
        // 1. 构造并编码账号登录请求体
        const body = proto.AccountLoginReq.encode(
            proto.AccountLoginReq.create({
                loginType: proto.LoginType.LoginDebug,
                loginName,
                token: '',
            }),
        ).finish();
        // 2. 通过网络客户端发送账号登录协议
        NetClient.send(proto.MsgId.MsgAccountLoginReq, body);
    }

    /** 发送区服列表拉取请求 */
    public static sendSectorList(): void {
        // 1. 编码空请求体并发送区服列表查询协议
        const body = proto.SectorListReq.encode(proto.SectorListReq.create({})).finish();
        NetClient.send(proto.MsgId.MsgSectorListReq, body);
    }

    /** 发送选定区服的角色登录请求 */
    public static sendPlayerLogin(sectorId: number): void {
        // 1. 编码目标区服 ID 并发送角色登录协议
        const body = proto.PlayerLoginReq.encode(
            proto.PlayerLoginReq.create({ sectorId }),
        ).finish();
        NetClient.send(proto.MsgId.MsgPlayerLoginReq, body);
    }
}
