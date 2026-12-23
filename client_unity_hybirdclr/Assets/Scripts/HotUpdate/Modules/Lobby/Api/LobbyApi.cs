using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Lobby
{
    /*
     功能：大厅匹配上行协议接口封装。
     */
    public static class LobbyApi
    {
        /// <summary>发送加入五子棋快速匹配队列的上行请求</summary>
        public static bool StartMatch()
        {
            // 1. 发送开始匹配协议消息
            return NetClient.Send(new GomokuMatchStartReq());
        }

        /// <summary>发送取消五子棋匹配的上行请求</summary>
        public static bool CancelMatch()
        {
            // 1. 发送取消匹配协议消息
            return NetClient.Send(new GomokuMatchCancelReq());
        }
    }
}
