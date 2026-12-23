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

        public static void Reset()
        {
            CurrentRankType = RankType.RankScore;
            EntryList.Clear();
            MyRank = 0;
            MyScore = 0;
        }

        public static void SetEntries(IList<RankEntry> rawEntries)
        {
            EntryList.Clear();
            if (rawEntries == null) return;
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
