using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Chat
{
    /*
     功能：房间聊天上行协议接口封装。
     */
    public static class ChatApi
    {
        /// <summary>发送房间频道聊天消息上行请求</summary>
        public static bool SendRoomChat(string content)
        {
            // 1. 组装房间频道聊天请求并通过网络客户端发送
            return NetClient.Send(new ChatSendReq
            {
                Channel = ChatChannel.ChatRoom,
                Content = content ?? string.Empty,
            });
        }
    }
}
