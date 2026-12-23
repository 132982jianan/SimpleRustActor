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
        public static void Init()
        {
            RankModel.Reset();

            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);
            NetClient.AddMsgListener<RankListResp>(OnMsgRankListResp);
        }

        public static void Open(RankType rankType = RankType.RankScore)
        {
            RankType target = rankType == RankType.RankUnknown ? RankType.RankScore : rankType;
            RankModel.CurrentRankType = target;
            UIManager.ShowModal(UIWindowConst.RankModalUI);

            var cfg = ConfigManager.GetRank((int)target);
            int topN = cfg != null && cfg.DefaultLimit > 0 ? cfg.DefaultLimit : GameConst.FallbackRankDefaultLimit;
            RankApi.GetRankList(topN, target);
        }

        private static void OnEventSessionReset()
        {
            RankModel.Reset();
        }

        private static void OnMsgRankListResp(RankListResp resp)
        {
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
                return;
            }

            RankModel.CurrentRankType = resp.RankType == RankType.RankUnknown ? RankType.RankScore : resp.RankType;
            RankModel.SetEntries(resp.Entries);
            RankModel.MyRank = resp.MyRank;
            RankModel.MyScore = resp.MyScore;

            EventBus.Emit(EventConst.RankUpdatedEvent);
        }
    }
}
