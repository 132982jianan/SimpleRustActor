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

        /// <summary>加载全部 Luban JSON 配置表并预排序榜单与商城只读列表</summary>
        public static void Init()
        {
            // 1. 使用 JSON 数组加载委托构造 Luban Tables 实例
            _tables = new Tables(LoadJsonArray);

            // 2. 按 RankId 升序缓存排行榜配置列表
            _sortedRanks = new List<RankConfig>(_tables.TbRankConfig.DataList);
            _sortedRanks.Sort((a, b) => a.RankId.CompareTo(b.RankId));

            // 3. 按 SortOrder 优先、ShopId 次之排序缓存商城商品列表并输出汇总日志
            _sortedShops = new List<ShopConfig>(_tables.TbShopConfig.DataList);
            _sortedShops.Sort((a, b) =>
            {
                int cmp = a.SortOrder.CompareTo(b.SortOrder);
                return cmp != 0 ? cmp : a.ShopId.CompareTo(b.ShopId);
            });

            Debug.Log($"[ConfigManager] Luban 配置加载完成: sector={Global?.DefaultSectorName}, boardSize={Global?.BoardSize}, ranks={_sortedRanks.Count}, shops={_sortedShops.Count}");
        }

        /// <summary>按榜单 ID 查询对应的排行榜配置条目</summary>
        public static RankConfig GetRank(int rankId)
        {
            // 1. 从 TbRankConfig 按主键安全查询配置记录
            return _tables?.TbRankConfig?.GetOrDefault(rankId);
        }

        /// <summary>获取已排序的排行榜配置只读列表</summary>
        public static IReadOnlyList<RankConfig> GetRankList()
        {
            // 1. 返回预排序的榜单列表，未初始化时返回空数组
            return _sortedRanks ?? (IReadOnlyList<RankConfig>)System.Array.Empty<RankConfig>();
        }

        /// <summary>按商品 ID 查询对应的商城商品配置条目</summary>
        public static ShopConfig GetShop(int shopId)
        {
            // 1. 从 TbShopConfig 按主键安全查询商品配置
            return _tables?.TbShopConfig?.GetOrDefault(shopId);
        }

        /// <summary>获取已排序的商城商品配置只读列表</summary>
        public static IReadOnlyList<ShopConfig> GetShopList()
        {
            // 1. 返回预排序的商品列表，未初始化时返回空数组
            return _sortedShops ?? (IReadOnlyList<ShopConfig>)System.Array.Empty<ShopConfig>();
        }

        /// <summary>查询商城中首项免费赠礼商品对应的欢乐豆数量</summary>
        public static long GetFreeShopBeans()
        {
            // 1. 遍历商品列表查找价格为 0 的免费项并返回其赠豆数，未找到返回 0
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

        /// <summary>通过 HotUpdateLoader 读取指定表名 JSON 文本并解析为 JArray</summary>
        private static JArray LoadJsonArray(string fileName)
        {
            // 1. 读取配置表 JSON 原文并解析为 Newtonsoft JArray
            string rawJson = HotUpdateLoader.Current.ReadConfigJson(fileName);
            return JArray.Parse(rawJson);
        }
    }
}
