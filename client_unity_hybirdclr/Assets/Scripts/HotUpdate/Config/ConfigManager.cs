using System.Collections.Generic;
using cfg;
using Newtonsoft.Json.Linq;
using SimpleRustActor.AOT.HotUpdate;
using UnityEngine;

namespace SimpleRustActor.HotUpdate.Config
{
    /*
     功能：Luban cs-newtonsoft-json 强类型配置表管理器，通过 HotUpdateLoader 读取 StreamingAssets/Config/Json/*.json，
          对外提供 TbGlobalConfig / TbRankConfig / TbShopConfig 只读查询接口，消除全部业务硬编码常量。
     */
    public static class ConfigManager
    {
        private static Tables _tables;
        private static List<RankConfig> _sortedRanks;
        private static List<ShopConfig> _sortedShops;

        public static GlobalConfig Global => _tables?.TbGlobalConfig?.Data;

        public static void Init()
        {
            _tables = new Tables(LoadJsonArray);

            _sortedRanks = new List<RankConfig>(_tables.TbRankConfig.DataList);
            _sortedRanks.Sort((a, b) => a.RankId.CompareTo(b.RankId));

            _sortedShops = new List<ShopConfig>(_tables.TbShopConfig.DataList);
            _sortedShops.Sort((a, b) =>
            {
                int cmp = a.SortOrder.CompareTo(b.SortOrder);
                return cmp != 0 ? cmp : a.ShopId.CompareTo(b.ShopId);
            });

            Debug.Log($"[ConfigManager] Luban 配置加载完成: sector={Global?.DefaultSectorName}, boardSize={Global?.BoardSize}, ranks={_sortedRanks.Count}, shops={_sortedShops.Count}");
        }

        public static RankConfig GetRank(int rankId)
        {
            return _tables?.TbRankConfig?.GetOrDefault(rankId);
        }

        public static IReadOnlyList<RankConfig> GetRankList()
        {
            return _sortedRanks ?? (IReadOnlyList<RankConfig>)System.Array.Empty<RankConfig>();
        }

        public static ShopConfig GetShop(int shopId)
        {
            return _tables?.TbShopConfig?.GetOrDefault(shopId);
        }

        public static IReadOnlyList<ShopConfig> GetShopList()
        {
            return _sortedShops ?? (IReadOnlyList<ShopConfig>)System.Array.Empty<ShopConfig>();
        }

        public static long GetFreeShopBeans()
        {
            var list = GetShopList();
            for (int i = 0; i < list.Count; i++)
            {
                if (list[i].PriceFen == 0)
                {
                    return list[i].Beans;
                }
            }
            return 0;
        }

        private static JArray LoadJsonArray(string fileName)
        {
            string rawJson = HotUpdateLoader.Current.ReadConfigJson(fileName);
            return JArray.Parse(rawJson);
        }
    }
}
