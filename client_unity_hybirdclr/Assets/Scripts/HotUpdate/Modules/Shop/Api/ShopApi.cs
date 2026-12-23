using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Shop
{
    /*
     功能：棋亭商城上行协议接口封装。
     */
    public static class ShopApi
    {
        /// <summary>发送拉取当日商城货架列表的上行请求</summary>
        public static bool GetShopList()
        {
            // 1. 发送商城列表请求协议
            return NetClient.Send(new ShopListReq());
        }

        /// <summary>发送领取或购买指定商城商品的上行请求</summary>
        public static bool BuyItem(int shopId, string day, int purchased, int priceFen, long beans)
        {
            // 1. 组装商品购买请求（携带逻辑日、已购次数与价格校验字段）并发送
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
