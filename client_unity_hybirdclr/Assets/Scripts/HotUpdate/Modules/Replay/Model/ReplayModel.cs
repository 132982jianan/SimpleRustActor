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

        /// <summary>清空棋谱摘要列表、当前选中棋谱与动作序列</summary>
        public static void Reset()
        {
            // 1. 清空列表、选中摘要与动作集合
            SummaryList.Clear();
            CurrentSummary = null;
            ActionList.Clear();
        }

        /// <summary>仅清空当前选中的回放棋谱及其动作序列</summary>
        public static void ClearCurrent()
        {
            // 1. 置空当前选中摘要并清空动作集合
            CurrentSummary = null;
            ActionList.Clear();
        }

        /// <summary>使用新的棋谱摘要列表覆写本地缓存</summary>
        public static void SetSummaries(List<ReplaySummaryViewData> list)
        {
            // 1. 清空旧列表并在输入非空时批量写入新摘要
            SummaryList.Clear();
            if (list != null) SummaryList.AddRange(list);
        }

        /// <summary>使用协议动作序列覆写当前正在查看的棋谱动作列表</summary>
        public static void SetActions(IList<GomokuReplayAction> actions)
        {
            // 1. 清空旧动作集合并判空保护
            ActionList.Clear();
            if (actions == null) return;

            // 2. 过滤空元素并按顺序复制全部棋谱动作
            for (int i = 0; i < actions.Count; i++)
            {
                if (actions[i] != null) ActionList.Add(actions[i]);
            }
        }
    }
}
