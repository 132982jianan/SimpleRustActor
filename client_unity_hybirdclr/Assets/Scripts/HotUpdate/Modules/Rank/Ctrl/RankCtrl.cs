using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Rank
{
    /*
     功能：全服双维度排行榜控制器，按 Luban TbRankConfig 读取 defaultLimit 拉取积分榜与豆子榜。
     */
    public static class RankCtrl
    {
        /// <summary>初始化排行榜数据模型并注册会话重置及榜单响应监听</summary>
        public static void Init()
        {
            // 1. 重置排行榜本地数据缓存
            RankModel.Reset();

            // 2. 订阅会话重置事件与排行榜拉取回包监听
            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);
            NetClient.AddMsgListener<RankListResp>(OnMsgRankListResp);
        }

        /// <summary>打开排行榜弹窗并按配置条数请求指定维度的榜单数据</summary>
        public static void Open(RankType rankType = RankType.RankScore)
        {
            // 1. 规范化榜单类型并打开排行榜模态窗口
            RankType target = rankType == RankType.RankUnknown ? RankType.RankScore : rankType;
            RankModel.CurrentRankType = target;
            UIManager.ShowModal(UIWindowConst.RankModalUI);

            // 2. 从 Luban 榜单配置读取默认展示条数并发起上行查询
            var cfg = ConfigManager.GetRank((int)target);
            int topN = cfg != null && cfg.DefaultLimit > 0 ? cfg.DefaultLimit : GameConst.FallbackRankDefaultLimit;
            RankApi.GetRankList(topN, target);
        }

        /// <summary>处理会话重置事件，清空排行榜缓存</summary>
        private static void OnEventSessionReset()
        {
            // 1. 重置排行榜数据模型
            RankModel.Reset();
        }

        /// <summary>处理排行榜列表响应，写入榜单条目与个人排名并通知刷新</summary>
        private static void OnMsgRankListResp(RankListResp resp)
        {
            // 1. 校验错误码，失败时弹出错误提示并返回
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
                return;
            }

            // 2. 更新当前榜单类型、榜单条目及玩家自身排名与数值
            RankModel.CurrentRankType = resp.RankType == RankType.RankUnknown ? RankType.RankScore : resp.RankType;
            RankModel.SetEntries(resp.Entries);
            RankModel.MyRank = resp.MyRank;
            RankModel.MyScore = resp.MyScore;

            // 3. 派发排行榜更新事件刷新弹窗界面
            EventBus.Emit(EventConst.RankUpdatedEvent);
        }
    }
}
