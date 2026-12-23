import { proto } from '../proto/game_proto';

export type ProtoNumberLike = number | { toString(): string } | null | undefined;

/**
 * Protobuf 静态模块编解码工具（底层由 patch_proto_esm.mjs 自动完成 Long 注册与 configure）。
 */
export class ProtoCodec {
    public static toSafeNumber(value: ProtoNumberLike): number {
        if (value === null || value === undefined) {
            return 0;
        }
        return typeof value === 'number' ? value : Number(value.toString());
    }

    public static encodeClientMsg(msgId: number, body: Uint8Array = new Uint8Array(0)): Uint8Array {
        return proto.ClientMsg.encode(
            proto.ClientMsg.create({ msgId, body }),
        ).finish();
    }

    public static decodeClientMsg(raw: Uint8Array): { msgId: number; body: Uint8Array } {
        const msg = proto.ClientMsg.decode(raw);
        return {
            msgId: msg.msgId ?? proto.MsgId.MsgNone,
            body: msg.body ?? new Uint8Array(0),
        };
    }
}
