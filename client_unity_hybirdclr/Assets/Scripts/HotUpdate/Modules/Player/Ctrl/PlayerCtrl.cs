using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Modules.Clock;
using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Player
{
    /*
     功能：玩家档案与资产控制器，负责同步玩家主档、豆子/积分变更以及跨逻辑业务日刷新通知。
     */
    public static class PlayerCtrl
    {
        public static void Init()
        {
            PlayerModel.Reset();

            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);
            NetClient.AddMsgListener<PlayerInfoPush>(OnMsgPlayerInfoPush);
            NetClient.AddMsgListener<PlayerDayChangedPush>(OnMsgPlayerDayChangedPush);
        }

        public static void UpdateBrief(PlayerBrief protoBrief)
        {
            PlayerModel.SetBrief(protoBrief);
            EventBus.Emit(EventConst.PlayerUpdatedEvent);
        }

        public static void UpdateBeans(long beans)
        {
            PlayerModel.SetBeans(beans);
            EventBus.Emit(EventConst.PlayerUpdatedEvent);
        }

        private static void OnEventSessionReset()
        {
            PlayerModel.Reset();
        }

        private static void OnMsgPlayerInfoPush(PlayerInfoPush push)
        {
            if (push.Player != null)
            {
                UpdateBrief(push.Player);
            }
        }

        private static void OnMsgPlayerDayChangedPush(PlayerDayChangedPush push)
        {
            ClockCtrl.Sync(push.ServerTime);
            if (push.Player != null)
            {
                UpdateBrief(push.Player);
            }
            ToastManager.Show("已跨入新的逻辑业务日，每日商城额度已刷新", ToastKindConst.Info);
        }
    }
}
