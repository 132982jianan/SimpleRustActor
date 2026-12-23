using System.Collections.Generic;
using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Replay
{
    /*
     功能：72 逻辑小时五子棋棋谱回放控制器。
     */
    public static class ReplayCtrl
    {
        public static void Init()
        {
            ReplayModel.Reset();

            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);
            NetClient.AddMsgListener<GomokuReplayListResp>(OnMsgReplayListResp);
            NetClient.AddMsgListener<GomokuReplayPlayResp>(OnMsgReplayPlayResp);
        }

        public static void OpenList()
        {
            ReplayModel.ClearCurrent();
            UIManager.ShowModal(UIWindowConst.ReplayModalUI);
            ReplayApi.GetReplayList();
        }

        public static void LoadReplay(long replayId)
        {
            ReplayApi.PlayReplay(replayId);
        }

        private static void OnEventSessionReset()
        {
            ReplayModel.Reset();
        }

        private static void OnMsgReplayListResp(GomokuReplayListResp resp)
        {
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
                return;
            }

            int defaultSize = ConfigManager.Global?.BoardSize ?? GameConst.FallbackBoardSize;
            var list = new List<ReplaySummaryViewData>();
            if (resp.Games != null)
            {
                for (int i = 0; i < resp.Games.Count; i++)
                {
                    GomokuReplaySummary g = resp.Games[i];
                    if (g == null) continue;
                    var item = new ReplaySummaryViewData
                    {
                        ReplayId = g.ReplayId,
                        EndedAt = g.EndedAt,
                        ExpiresAt = g.ExpiresAt,
                        Winner = g.Winner,
                        Reason = g.Reason,
                        MoveCount = g.MoveCount,
                        BoardSize = g.BoardSize > 0 ? g.BoardSize : defaultSize,
                    };
                    if (g.Players != null) item.Players.AddRange(g.Players);
                    list.Add(item);
                }
            }

            ReplayModel.SetSummaries(list);
            EventBus.Emit(EventConst.ReplayListUpdatedEvent);
        }

        private static void OnMsgReplayPlayResp(GomokuReplayPlayResp resp)
        {
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
                return;
            }

            ReplayModel.CurrentSummary = null;
            var summaries = ReplayModel.List;
            for (int i = 0; i < summaries.Count; i++)
            {
                if (summaries[i].ReplayId == resp.ReplayId)
                {
                    ReplayModel.CurrentSummary = summaries[i];
                    break;
                }
            }

            ReplayModel.SetActions(resp.Actions);
            EventBus.Emit(EventConst.ReplayActionsUpdatedEvent);
        }
    }
}
