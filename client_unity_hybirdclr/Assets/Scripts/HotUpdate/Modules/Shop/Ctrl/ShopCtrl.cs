using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Shop
{
    /*
     功能：棋亭商城控制器，负责拉取上海逻辑日货架、每日免费领豆与模拟购豆。
     */
    public static class ShopCtrl
    {
        /// <summary>初始化商城数据模型并注册会话重置及商城协议监听</summary>
        public static void Init()
        {
            // 1. 重置商城货架数据缓存
            ShopModel.Reset();

            // 2. 订阅会话重置事件与货架推送、列表回包、购买回包监听
            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);
            NetClient.AddMsgListener<ShopShelfPush>(OnMsgShopShelfPush);
            NetClient.AddMsgListener<ShopListResp>(OnMsgShopListResp);
            NetClient.AddMsgListener<ShopBuyResp>(OnMsgShopBuyResp);
        }

        /// <summary>打开商城弹窗并向服务端请求最新当日货架</summary>
        public static void Open()
        {
            // 1. 打开商城模态弹窗
            UIManager.ShowModal(UIWindowConst.ShopModalUI);

            // 2. 请求拉取最新逻辑日商城货架数据
            ShopApi.GetShopList();
        }

        /// <summary>发起指定商城商品的领取或模拟购买请求</summary>
        public static void BuyItem(ShopItemViewData item)
        {
            // 1. 判空保护
            if (item == null) return;

            // 2. 调用商城接口发送购买请求
            ShopApi.BuyItem(item.ShopId, ShopModel.Day, item.Purchased, item.PriceFen, item.Beans);
        }

        /// <summary>处理会话重置事件，清空本地商城货架数据</summary>
        private static void OnEventSessionReset()
        {
            // 1. 重置商城数据模型
            ShopModel.Reset();
        }

        /// <summary>处理服务端下推的商城货架刷新通知</summary>
        private static void OnMsgShopShelfPush(ShopShelfPush push)
        {
            // 1. 将最新货架写入模型
            ShopModel.ApplyShelf(push.Shelf);

            // 2. 派发商城更新事件驱动弹窗刷新
            EventBus.Emit(EventConst.ShopUpdatedEvent);
        }

        /// <summary>处理商城列表查询响应，成功时刷新货架否则提示错误</summary>
        private static void OnMsgShopListResp(ShopListResp resp)
        {
            // 1. 成功时写入最新货架并广播刷新事件，失败时弹出错误 Toast
            if (resp.Code == ErrorCode.ErrOk)
            {
                ShopModel.ApplyShelf(resp.Shelf);
                EventBus.Emit(EventConst.ShopUpdatedEvent);
            }
            else
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }
        }

        /// <summary>处理商城购买响应，同步最新限购货架并反馈到账或失败信息</summary>
        private static void OnMsgShopBuyResp(ShopBuyResp resp)
        {
            // 1. 先同步回包携带的最新货架状态并刷新界面
            ShopModel.ApplyShelf(resp.Shelf);
            EventBus.Emit(EventConst.ShopUpdatedEvent);

            // 2. 根据结果码提示到账欢乐豆或展示错误原因
            if (resp.Code == ErrorCode.ErrOk)
            {
                ToastManager.Show($"领取/购买成功！到账 +{resp.AddedBeans} 欢乐豆", ToastKindConst.Ok);
            }
            else
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }
        }
    }
}
