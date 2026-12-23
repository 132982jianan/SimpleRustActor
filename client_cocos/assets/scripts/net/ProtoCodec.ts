import { proto } from '../proto/game_proto';

export type ProtoNumberLike = number | { toString(): string } | null | undefined;

/**
 * Protobuf 静态模块编解码工具（底层由 patch_proto_esm.mjs 自动完成 Long 注册与 configure）。
 */
export class ProtoCodec {
    /** 将 Protobuf 数值或 Long 对象安全转换为普通 number（空值归零） */
    public static toSafeNumber(value: ProtoNumberLike): number {
        // 1. 空值或未定义统一返回 0
        if (value === null || value === undefined) {
            return 0;
        }
        // 2. 原生数字直接返回，Long 等对象通过字符串转为 number
        return typeof value === 'number' ? value : Number(value.toString());
    }

    /** 将协议号与载荷字节序列化为外层 ClientMsg 二进制包 */
    public static encodeClientMsg(msgId: number, body: Uint8Array = new Uint8Array(0)): Uint8Array {
        // 1. 构造 ClientMsg 实例并编码输出最终 Uint8Array
        return proto.ClientMsg.encode(
            proto.ClientMsg.create({ msgId, body }),
        ).finish();
    }

    /** 将解密后的外层二进制包反序列化为协议号与业务体字节 */
    public static decodeClientMsg(raw: Uint8Array): { msgId: number; body: Uint8Array } {
        // 1. 使用 Protobuf 解码外层 ClientMsg 结构
        const msg = proto.ClientMsg.decode(raw);
        // 2. 对缺失字段做默认值兜底并返回 msgId 与 body
        return {
            msgId: msg.msgId ?? proto.MsgId.MsgNone,
            body: msg.body ?? new Uint8Array(0),
        };
    }
}
