using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Rank
{
    /*
     功能：排行榜上行协议接口封装。
     */
    public static class RankApi
    {
        /// <summary>发送拉取指定类型排行榜前 N 名数据的上行请求</summary>
        public static bool GetRankList(int topN, RankType rankType)
        {
            // 1. 组装排行榜查询请求并通过网络客户端发送
            return NetClient.Send(new RankListReq
            {
                TopN = topN,
                RankType = rankType,
            });
        }
    }
}
