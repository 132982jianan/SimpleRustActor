using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Replay
{
    /*
     功能：五子棋棋谱回放上行协议接口封装。
     */
    public static class ReplayApi
    {
        /// <summary>发送获取近期终局棋谱摘要列表的上行请求</summary>
        public static bool GetReplayList()
        {
            // 1. 发送棋谱回放列表查询协议
            return NetClient.Send(new GomokuReplayListReq());
        }

        /// <summary>发送拉取指定棋谱完整动作序列的上行请求</summary>
        public static bool PlayReplay(long replayId)
        {
            // 1. 携带目标棋谱 ID 发送回放详情请求
            return NetClient.Send(new GomokuReplayPlayReq
            {
                ReplayId = replayId,
            });
        }
    }
}
