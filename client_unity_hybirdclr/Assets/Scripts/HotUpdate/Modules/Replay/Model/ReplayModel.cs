using System.Collections.Generic;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Replay
{
    public sealed class ReplaySummaryViewData
    {
        public long ReplayId;
        public long EndedAt;
        public long ExpiresAt;
        public List<GomokuReplaySeat> Players = new List<GomokuReplaySeat>();
        public GomokuPieceColor Winner;
        public GomokuGameOverReason Reason;
        public int MoveCount;
        public int BoardSize;
    }

    /*
     功能：72 逻辑小时棋谱回放数据模型。
     */
    public static class ReplayModel
    {
        private static readonly List<ReplaySummaryViewData> SummaryList = new List<ReplaySummaryViewData>();
        private static readonly List<GomokuReplayAction> ActionList = new List<GomokuReplayAction>();

        public static IReadOnlyList<ReplaySummaryViewData> List => SummaryList;
        public static ReplaySummaryViewData CurrentSummary { get; set; }
        public static IReadOnlyList<GomokuReplayAction> CurrentActions => ActionList;

        public static void Reset()
        {
            SummaryList.Clear();
            CurrentSummary = null;
            ActionList.Clear();
        }

        public static void ClearCurrent()
        {
            CurrentSummary = null;
            ActionList.Clear();
        }

        public static void SetSummaries(List<ReplaySummaryViewData> list)
        {
            SummaryList.Clear();
            if (list != null) SummaryList.AddRange(list);
        }

        public static void SetActions(IList<GomokuReplayAction> actions)
        {
            ActionList.Clear();
            if (actions == null) return;
            for (int i = 0; i < actions.Count; i++)
            {
                if (actions[i] != null) ActionList.Add(actions[i]);
            }
        }
    }
}
