using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Gomoku
{
    /*
     功能：五子棋房间对弈上行协议接口封装。
     */
    public static class GomokuApi
    {
        public static bool Move(int x, int y)
        {
            return NetClient.Send(new GomokuMoveReq { X = x, Y = y });
        }

        public static bool Resign()
        {
            return NetClient.Send(new GomokuResignReq());
        }

        public static bool OfferDraw()
        {
            return NetClient.Send(new GomokuDrawOfferReq());
        }

        public static bool RespondDraw(bool accept)
        {
            return NetClient.Send(new GomokuDrawRespondReq { Accept = accept });
        }
    }
}
