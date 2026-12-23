using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Lobby
{
    /*
     功能：大厅匹配上行协议接口封装。
     */
    public static class LobbyApi
    {
        public static bool StartMatch()
        {
            return NetClient.Send(new GomokuMatchStartReq());
        }

        public static bool CancelMatch()
        {
            return NetClient.Send(new GomokuMatchCancelReq());
        }
    }
}
