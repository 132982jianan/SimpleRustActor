using System.Collections.Generic;
using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Shop
{
    public sealed class ShopItemViewData
    {
        public int ShopId;
        public string Name;
        public int PriceFen;
        public long Beans;
        public int DailyLimit;
        public int Purchased;
        public string IconKey;
        public int SortOrder;
    }

    /*
     功能：棋亭商城数据模型，维护当前上海逻辑日期与按 Luban SortOrder 排序的商城货架。
     */
    public static class ShopModel
    {
        private static readonly List<ShopItemViewData> ItemList = new List<ShopItemViewData>();

        public static string Day { get; private set; } = string.Empty;
        public static IReadOnlyList<ShopItemViewData> Items => ItemList;

        public static void Reset()
        {
            Day = string.Empty;
            ItemList.Clear();
        }

        public static void ApplyShelf(ShopShelf shelf)
        {
            if (shelf == null) return;
            Day = shelf.Day ?? string.Empty;
            ItemList.Clear();

            var rawItems = shelf.Items;
            if (rawItems != null)
            {
                for (int i = 0; i < rawItems.Count; i++)
                {
                    ShopItem it = rawItems[i];
                    if (it == null) continue;
                    var cfg = ConfigManager.GetShop(it.ShopId);
                    ItemList.Add(new ShopItemViewData
                    {
                        ShopId = it.ShopId,
                        Name = !string.IsNullOrEmpty(it.Name) ? it.Name : (cfg?.Name ?? string.Empty),
                        PriceFen = it.PriceFen > 0 ? it.PriceFen : (cfg?.PriceFen ?? 0),
                        Beans = it.Beans > 0 ? it.Beans : (cfg?.Beans ?? 0L),
                        DailyLimit = it.DailyLimit > 0 ? it.DailyLimit : (cfg?.DailyLimit ?? 1),
                        Purchased = it.Purchased,
                        IconKey = !string.IsNullOrEmpty(it.IconKey) ? it.IconKey : (cfg?.IconKey ?? string.Empty),
                        SortOrder = cfg?.SortOrder ?? i,
                    });
                }
            }

            ItemList.Sort((a, b) =>
            {
                int cmp = a.SortOrder.CompareTo(b.SortOrder);
                return cmp != 0 ? cmp : a.ShopId.CompareTo(b.ShopId);
            });
        }
    }
}
