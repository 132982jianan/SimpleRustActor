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
        public static void Init()
        {
            ShopModel.Reset();

            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);
            NetClient.AddMsgListener<ShopShelfPush>(OnMsgShopShelfPush);
            NetClient.AddMsgListener<ShopListResp>(OnMsgShopListResp);
            NetClient.AddMsgListener<ShopBuyResp>(OnMsgShopBuyResp);
        }

        public static void Open()
        {
            UIManager.ShowModal(UIWindowConst.ShopModalUI);
            ShopApi.GetShopList();
        }

        public static void BuyItem(ShopItemViewData item)
        {
            if (item == null) return;
            ShopApi.BuyItem(item.ShopId, ShopModel.Day, item.Purchased, item.PriceFen, item.Beans);
        }

        private static void OnEventSessionReset()
        {
            ShopModel.Reset();
        }

        private static void OnMsgShopShelfPush(ShopShelfPush push)
        {
            ShopModel.ApplyShelf(push.Shelf);
            EventBus.Emit(EventConst.ShopUpdatedEvent);
        }

        private static void OnMsgShopListResp(ShopListResp resp)
        {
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

        private static void OnMsgShopBuyResp(ShopBuyResp resp)
        {
            ShopModel.ApplyShelf(resp.Shelf);
            EventBus.Emit(EventConst.ShopUpdatedEvent);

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
