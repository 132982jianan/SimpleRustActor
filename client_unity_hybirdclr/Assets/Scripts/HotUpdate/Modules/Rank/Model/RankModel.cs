using System.Collections.Generic;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Rank
{
    public sealed class RankEntryViewData
    {
        public int Rank;
        public long PlayerId;
        public string Nickname;
        public long Score;
    }

    /*
     功能：全服双维度排行榜数据模型。
     */
    public static class RankModel
    {
        private static readonly List<RankEntryViewData> EntryList = new List<RankEntryViewData>();

        public static RankType CurrentRankType { get; set; } = RankType.RankScore;
        public static IReadOnlyList<RankEntryViewData> Entries => EntryList;
        public static int MyRank { get; set; }
        public static long MyScore { get; set; }

        /// <summary>重置排行榜类型、条目列表与个人排名信息</summary>
        public static void Reset()
        {
            // 1. 恢复默认积分榜并清空榜单条目与自身数据
            CurrentRankType = RankType.RankScore;
            EntryList.Clear();
            MyRank = 0;
            MyScore = 0;
        }

        /// <summary>将协议层榜单条目列表转换为视图数据集合</summary>
        public static void SetEntries(IList<RankEntry> rawEntries)
        {
            // 1. 清空旧榜单缓存并判空保护
            EntryList.Clear();
            if (rawEntries == null) return;

            // 2. 遍历转换每一条排行榜记录并补齐名次与昵称默认值
            for (int i = 0; i < rawEntries.Count; i++)
            {
                RankEntry e = rawEntries[i];
                if (e == null) continue;
                EntryList.Add(new RankEntryViewData
                {
                    Rank = e.Rank > 0 ? e.Rank : i + 1,
                    PlayerId = e.PlayerId,
                    Nickname = e.Nickname ?? string.Empty,
                    Score = e.Score,
                });
            }
        }
    }
}
