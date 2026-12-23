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
        public static void Init()
        {
            LobbyModel.Reset();

            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);

            NetClient.AddMsgListener<GomokuMatchStartResp>(OnMsgMatchStartResp);
            NetClient.AddMsgListener<GomokuMatchCancelResp>(OnMsgMatchCancelResp);
            NetClient.AddMsgListener<GomokuMatchSuccessPush>(OnMsgMatchSuccessPush);
        }

        public static void StartMatch()
        {
            LobbyApi.StartMatch();
        }

        public static void CancelMatch()
        {
            LobbyApi.CancelMatch();
        }

        private static void OnEventSessionReset()
        {
            LobbyModel.Reset();
        }

        private static void OnMsgMatchStartResp(GomokuMatchStartResp resp)
        {
            if (resp.Code == ErrorCode.ErrOk)
            {
                LobbyModel.Matching = true;
                LobbyModel.QueueSize = resp.QueueSize > 0 ? resp.QueueSize : 1;
                PlayerCtrl.UpdateBeans(resp.RemainBeans);
                EventBus.Emit(EventConst.MatchUpdatedEvent);
                ToastManager.Show("已加入五子棋匹配队列，等待对手...", ToastKindConst.Info);
                return;
            }

            LobbyModel.Matching = false;
            EventBus.Emit(EventConst.MatchUpdatedEvent);
            ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
        }

        private static void OnMsgMatchCancelResp(GomokuMatchCancelResp resp)
        {
            LobbyModel.Matching = false;

            if (resp.Code == ErrorCode.ErrOk)
            {
                PlayerCtrl.UpdateBeans(resp.RemainBeans);
                ToastManager.Show("已取消匹配，入场豆已全额退还", ToastKindConst.Ok);
            }
            else
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }

            EventBus.Emit(EventConst.MatchUpdatedEvent);
        }

        private static void OnMsgMatchSuccessPush(GomokuMatchSuccessPush push)
        {
            LobbyModel.Matching = false;
            EventBus.Emit(EventConst.MatchSuccessEvent, push);

            string opp = !string.IsNullOrEmpty(push.OpponentName) ? push.OpponentName : "棋手";
            ToastManager.Show($"匹配成功！对手：{opp}", ToastKindConst.Ok);
        }
    }
}
