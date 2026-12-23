import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 房间聊天协议发送接口。
 */
export class ChatApi {
    /** 发送房间频道聊天消息请求 */
    public static sendRoomMessage(content: string): void {
        // 1. 构造并编码房间聊天协议体
        const body = proto.ChatSendReq.encode(
            proto.ChatSendReq.create({
                channel: proto.ChatChannel.ChatRoom,
                content,
            }),
        ).finish();
        // 2. 通过网络客户端发送聊天请求包
        NetClient.send(proto.MsgId.MsgChatSendReq, body);
    }
}
