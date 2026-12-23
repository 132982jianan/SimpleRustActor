using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Shop
{
    /*
     功能：棋亭商城上行协议接口封装。
     */
    public static class ShopApi
    {
        public static bool GetShopList()
        {
            return NetClient.Send(new ShopListReq());
        }

        public static bool BuyItem(int shopId, string day, int purchased, int priceFen, long beans)
        {
            return NetClient.Send(new ShopBuyReq
            {
                ShopId = shopId,
                Day = day ?? string.Empty,
                Purchased = purchased,
                PriceFen = priceFen,
                Beans = beans,
            });
        }
    }
}
