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
        /// <summary>初始化回放模块数据并注册会话重置及棋谱协议监听</summary>
        public static void Init()
        {
            // 1. 重置棋谱回放数据模型
            ReplayModel.Reset();

            // 2. 订阅会话重置事件与棋谱列表、棋谱播放回包监听
            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);
            NetClient.AddMsgListener<GomokuReplayListResp>(OnMsgReplayListResp);
            NetClient.AddMsgListener<GomokuReplayPlayResp>(OnMsgReplayPlayResp);
        }

        /// <summary>打开棋谱回放弹窗并向服务端拉取最新棋谱摘要列表</summary>
        public static void OpenList()
        {
            // 1. 清空上次选中的棋谱动作并打开回放模态窗
            ReplayModel.ClearCurrent();
            UIManager.ShowModal(UIWindowConst.ReplayModalUI);

            // 2. 请求拉取近期终局棋谱列表
            ReplayApi.GetReplayList();
        }

        /// <summary>请求加载指定棋谱 ID 的完整对局步骤</summary>
        public static void LoadReplay(long replayId)
        {
            // 1. 调用回放接口发送棋谱详情请求
            ReplayApi.PlayReplay(replayId);
        }

        /// <summary>处理会话重置事件，清空本地棋谱列表与当前回放缓存</summary>
        private static void OnEventSessionReset()
        {
            // 1. 重置回放数据模型
            ReplayModel.Reset();
        }

        /// <summary>处理棋谱列表响应，转换为摘要视图数据并通知界面刷新</summary>
        private static void OnMsgReplayListResp(GomokuReplayListResp resp)
        {
            // 1. 校验错误码，失败时提示错误并返回
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
                return;
            }

            // 2. 将协议棋谱摘要列表转换为客户端视图数据结构并补全默认棋盘尺寸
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

            // 3. 写入摘要列表到模型并派发列表更新事件
            ReplayModel.SetSummaries(list);
            EventBus.Emit(EventConst.ReplayListUpdatedEvent);
        }

        /// <summary>处理棋谱动作序列响应，定位当前摘要、写入动作流并通知界面播放</summary>
        private static void OnMsgReplayPlayResp(GomokuReplayPlayResp resp)
        {
            // 1. 校验错误码，失败时弹出错误提示并返回
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
                return;
            }

            // 2. 在已缓存的摘要列表中查找并绑定当前选中的棋谱摘要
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

            // 3. 写入完整动作序列并派发棋谱动作更新事件
            ReplayModel.SetActions(resp.Actions);
            EventBus.Emit(EventConst.ReplayActionsUpdatedEvent);
        }
    }
}
