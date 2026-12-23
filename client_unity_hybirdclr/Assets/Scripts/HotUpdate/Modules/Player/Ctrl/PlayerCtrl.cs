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
        /// <summary>初始化玩家模块数据并注册会话重置及档案同步监听</summary>
        public static void Init()
        {
            // 1. 清空玩家档案数据模型
            PlayerModel.Reset();

            // 2. 订阅会话重置事件以及玩家档案、跨日刷新推送
            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);
            NetClient.AddMsgListener<PlayerInfoPush>(OnMsgPlayerInfoPush);
            NetClient.AddMsgListener<PlayerDayChangedPush>(OnMsgPlayerDayChangedPush);
        }

        /// <summary>更新当前玩家全量档案摘要并广播变更事件</summary>
        public static void UpdateBrief(PlayerBrief protoBrief)
        {
            // 1. 写入转换后的玩家档案数据
            PlayerModel.SetBrief(protoBrief);

            // 2. 派发玩家数据更新事件刷新相关视图
            EventBus.Emit(EventConst.PlayerUpdatedEvent);
        }

        /// <summary>仅更新当前玩家的欢乐豆余额并广播变更事件</summary>
        public static void UpdateBeans(long beans)
        {
            // 1. 更新玩家模型中的欢乐豆数量
            PlayerModel.SetBeans(beans);

            // 2. 派发玩家数据更新事件
            EventBus.Emit(EventConst.PlayerUpdatedEvent);
        }

        /// <summary>处理会话重置事件，清空当前登录玩家缓存</summary>
        private static void OnEventSessionReset()
        {
            // 1. 重置玩家档案数据模型
            PlayerModel.Reset();
        }

        /// <summary>处理服务端下推的玩家档案变更通知</summary>
        private static void OnMsgPlayerInfoPush(PlayerInfoPush push)
        {
            // 1. 若推送包含有效玩家摘要，则更新模型并通知视图
            if (push.Player != null)
            {
                UpdateBrief(push.Player);
            }
        }

        /// <summary>处理跨逻辑业务日推送，同步时钟、刷新档案并提示用户</summary>
        private static void OnMsgPlayerDayChangedPush(PlayerDayChangedPush push)
        {
            // 1. 同步推送携带的最新服务端逻辑时间
            ClockCtrl.Sync(push.ServerTime);

            // 2. 若携带玩家档案则刷新本地缓存
            if (push.Player != null)
            {
                UpdateBrief(push.Player);
            }

            // 3. 弹出跨业务日与每日商城额度刷新提示
            ToastManager.Show("已跨入新的逻辑业务日，每日商城额度已刷新", ToastKindConst.Info);
        }
    }
}
