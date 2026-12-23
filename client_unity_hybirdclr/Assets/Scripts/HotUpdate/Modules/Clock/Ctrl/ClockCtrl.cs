using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Clock
{
    /*
     功能：分布式逻辑时钟控制器，响应心跳校时与运维调时推送，并每秒驱动逻辑时钟刷新。
     */
    public static class ClockCtrl
    {
        private static float _tickAcc;

        public static void Init()
        {
            ClockModel.Reset();
            _tickAcc = 0f;

            NetClient.AddMsgListener<HeartBeatResp>(OnMsgHeartBeatResp);
            NetClient.AddMsgListener<GameTimeSyncPush>(OnMsgGameTimeSyncPush);
        }

        public static void Tick(float dt)
        {
            _tickAcc += dt;
            if (_tickAcc < GameConst.ClockTickIntervalSeconds) return;

            _tickAcc -= GameConst.ClockTickIntervalSeconds;
            ClockModel.RefreshNow();
            EventBus.Emit(EventConst.ClockUpdatedEvent);
        }

        public static void Sync(long serverMs)
        {
            if (ClockModel.SyncServerTime(serverMs))
            {
                EventBus.Emit(EventConst.ClockUpdatedEvent);
            }
        }

        private static void OnMsgHeartBeatResp(HeartBeatResp resp)
        {
            Sync(resp.ServerTime);
        }

        private static void OnMsgGameTimeSyncPush(GameTimeSyncPush push)
        {
            Sync(push.ServerTime);
            ToastManager.Show("服务端逻辑时钟已同步更新", ToastKindConst.Info);
        }
    }
}
