using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Gomoku
{
    /*
     功能：五子棋房间对弈上行协议接口封装。
     */
    public static class GomokuApi
    {
        /// <summary>发送五子棋落子坐标上行请求</summary>
        public static bool Move(int x, int y)
        {
            // 1. 携带棋盘坐标 (x, y) 发送落子请求
            return NetClient.Send(new GomokuMoveReq { X = x, Y = y });
        }

        /// <summary>发送五子棋认输上行请求</summary>
        public static bool Resign()
        {
            // 1. 发送认输协议请求
            return NetClient.Send(new GomokuResignReq());
        }

        /// <summary>发送五子棋主动求和上行请求</summary>
        public static bool OfferDraw()
        {
            // 1. 发送求和申请协议
            return NetClient.Send(new GomokuDrawOfferReq());
        }

        /// <summary>发送回应对手求和请求的上行协议</summary>
        public static bool RespondDraw(bool accept)
        {
            // 1. 携带是否同意标志发送求和回应请求
            return NetClient.Send(new GomokuDrawRespondReq { Accept = accept });
        }
    }
}
