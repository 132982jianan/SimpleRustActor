import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';

/**
 * 房间聊天协议发送接口。
 */
export class ChatApi {
    public static sendRoomMessage(content: string): void {
        const body = proto.ChatSendReq.encode(
            proto.ChatSendReq.create({
                channel: proto.ChatChannel.ChatRoom,
                content,
            }),
        ).finish();
        NetClient.send(proto.MsgId.MsgChatSendReq, body);
    }
}
