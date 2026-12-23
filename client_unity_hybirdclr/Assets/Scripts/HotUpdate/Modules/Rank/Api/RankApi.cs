using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Rank
{
    /*
     功能：排行榜上行协议接口封装。
     */
    public static class RankApi
    {
        public static bool GetRankList(int topN, RankType rankType)
        {
            return NetClient.Send(new RankListReq
            {
                TopN = topN,
                RankType = rankType,
            });
        }
    }
}
