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

        /// <summary>清空当前逻辑日期与商城货架商品列表</summary>
        public static void Reset()
        {
            // 1. 重置逻辑日字符串并清空货架商品集合
            Day = string.Empty;
            ItemList.Clear();
        }

        /// <summary>应用服务端下发的货架数据，结合 Luban 配置补全展示字段并排序</summary>
        public static void ApplyShelf(ShopShelf shelf)
        {
            // 1. 判空保护，更新当前逻辑日期并清空旧商品列表
            if (shelf == null) return;
            Day = shelf.Day ?? string.Empty;
            ItemList.Clear();

            // 2. 遍历服务端商品并结合 Luban 配置兜底名称、价格、豆子与排序权重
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

            // 3. 按 SortOrder 升序排序，相同权重时按 ShopId 稳定排序
            ItemList.Sort((a, b) =>
            {
                int cmp = a.SortOrder.CompareTo(b.SortOrder);
                return cmp != 0 ? cmp : a.ShopId.CompareTo(b.ShopId);
            });
        }
    }
}
