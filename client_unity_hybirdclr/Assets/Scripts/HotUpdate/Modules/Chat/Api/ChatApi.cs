using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Chat
{
    /*
     功能：房间聊天上行协议接口封装。
     */
    public static class ChatApi
    {
        public static bool SendRoomChat(string content)
        {
            return NetClient.Send(new ChatSendReq
            {
                Channel = ChatChannel.ChatRoom,
                Content = content ?? string.Empty,
            });
        }
    }
}
