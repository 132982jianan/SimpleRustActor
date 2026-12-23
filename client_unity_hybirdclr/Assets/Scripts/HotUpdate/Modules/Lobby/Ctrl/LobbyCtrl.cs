using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Modules.Player;
using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Lobby
{
    /*
     功能：大厅与快速匹配控制器，负责发起匹配预扣豆、取消匹配退豆及匹配成功事件分发。
     */
    public static class LobbyCtrl
    {
        /// <summary>初始化大厅模块数据并注册会话重置与匹配协议监听</summary>
        public static void Init()
        {
            // 1. 重置大厅匹配状态模型
            LobbyModel.Reset();

            // 2. 订阅会话重置事件
            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);

            // 3. 注册开始匹配回包、取消匹配回包及匹配成功推送监听
            NetClient.AddMsgListener<GomokuMatchStartResp>(OnMsgMatchStartResp);
            NetClient.AddMsgListener<GomokuMatchCancelResp>(OnMsgMatchCancelResp);
            NetClient.AddMsgListener<GomokuMatchSuccessPush>(OnMsgMatchSuccessPush);
        }

        /// <summary>发起五子棋快速匹配请求</summary>
        public static void StartMatch()
        {
            // 1. 调用大厅接口发送开始匹配协议
            LobbyApi.StartMatch();
        }

        /// <summary>发起取消五子棋匹配请求</summary>
        public static void CancelMatch()
        {
            // 1. 调用大厅接口发送取消匹配协议
            LobbyApi.CancelMatch();
        }

        /// <summary>处理会话重置事件，清空匹配队列状态</summary>
        private static void OnEventSessionReset()
        {
            // 1. 重置大厅匹配数据模型
            LobbyModel.Reset();
        }

        /// <summary>处理开始匹配响应，更新队列状态与预扣后的豆子余额</summary>
        private static void OnMsgMatchStartResp(GomokuMatchStartResp resp)
        {
            // 1. 匹配请求成功时更新排队状态、同步剩余欢乐豆并通知界面
            if (resp.Code == ErrorCode.ErrOk)
            {
                LobbyModel.Matching = true;
                LobbyModel.QueueSize = resp.QueueSize > 0 ? resp.QueueSize : 1;
                PlayerCtrl.UpdateBeans(resp.RemainBeans);
                EventBus.Emit(EventConst.MatchUpdatedEvent);
                ToastManager.Show("已加入五子棋匹配队列，等待对手...", ToastKindConst.Info);
                return;
            }

            // 2. 匹配请求失败时复位匹配状态并提示具体错误原因
            LobbyModel.Matching = false;
            EventBus.Emit(EventConst.MatchUpdatedEvent);
            ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
        }

        /// <summary>处理取消匹配响应，复位排队态并同步退豆后的余额</summary>
        private static void OnMsgMatchCancelResp(GomokuMatchCancelResp resp)
        {
            // 1. 无论结果先将本地匹配标志置为未匹配
            LobbyModel.Matching = false;

            // 2. 成功时刷新退还后的豆子并提示，失败时展示错误信息
            if (resp.Code == ErrorCode.ErrOk)
            {
                PlayerCtrl.UpdateBeans(resp.RemainBeans);
                ToastManager.Show("已取消匹配，入场豆已全额退还", ToastKindConst.Ok);
            }
            else
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }

            // 3. 派发匹配状态更新事件刷新大厅按钮展示
            EventBus.Emit(EventConst.MatchUpdatedEvent);
        }

        /// <summary>处理匹配成功推送，分发进入房间事件并提示对手名称</summary>
        private static void OnMsgMatchSuccessPush(GomokuMatchSuccessPush push)
        {
            // 1. 退出本地排队态并派发匹配成功领域事件
            LobbyModel.Matching = false;
            EventBus.Emit(EventConst.MatchSuccessEvent, push);

            // 2. 格式化对手昵称并弹出匹配成功提示
            string opp = !string.IsNullOrEmpty(push.OpponentName) ? push.OpponentName : "棋手";
            ToastManager.Show($"匹配成功！对手：{opp}", ToastKindConst.Ok);
        }
    }
}
