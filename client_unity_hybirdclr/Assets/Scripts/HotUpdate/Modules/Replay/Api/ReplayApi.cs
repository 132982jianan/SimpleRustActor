using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Replay
{
    /*
     功能：五子棋棋谱回放上行协议接口封装。
     */
    public static class ReplayApi
    {
        public static bool GetReplayList()
        {
            return NetClient.Send(new GomokuReplayListReq());
        }

        public static bool PlayReplay(long replayId)
        {
            return NetClient.Send(new GomokuReplayPlayReq
            {
                ReplayId = replayId,
            });
        }
    }
}
