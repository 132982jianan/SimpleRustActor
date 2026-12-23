using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Player
{
    public sealed class PlayerProfileData
    {
        public long PlayerId;
        public string Nickname;
        public int Score;
        public long Beans;
        public bool Online;
        public int Wins;
        public int Losses;
        public int Draws;
        public int SectorId;
    }

    /*
     功能：玩家档案与资产数据模型，维护当前登录玩家昵称、欢乐豆、竞技积分与五子棋战绩摘要。
     */
    public static class PlayerModel
    {
        public static PlayerProfileData Brief { get; private set; }

        /// <summary>清空当前缓存的玩家档案数据</summary>
        public static void Reset()
        {
            // 1. 将玩家档案引用置空
            Brief = null;
        }

        /// <summary>获取当前已登录玩家的 ID，未登录时返回 0</summary>
        public static long GetPlayerId()
        {
            // 1. 空安全读取当前档案的 PlayerId
            return Brief?.PlayerId ?? 0L;
        }

        /// <summary>将协议层的玩家摘要对象转换为客户端档案模型并补齐默认值</summary>
        public static void SetBrief(PlayerBrief protoBrief)
        {
            // 1. 读取全局默认配置与五子棋战绩子结构
            var g = ConfigManager.Global;
            var stats = protoBrief?.GomokuStats;

            // 2. 构造新的玩家档案数据对象并填充缺省兜底值
            Brief = new PlayerProfileData
            {
                PlayerId = protoBrief?.PlayerId ?? 0L,
                Nickname = !string.IsNullOrEmpty(protoBrief?.Nickname) ? protoBrief.Nickname : "棋手",
                Score = protoBrief != null ? protoBrief.Score : (g?.InitScore ?? GameConst.FallbackInitScore),
                Beans = protoBrief?.Beans ?? 0L,
                Online = protoBrief == null || protoBrief.Online,
                Wins = stats?.Wins ?? 0,
                Losses = stats?.Losses ?? 0,
                Draws = stats?.Draws ?? 0,
                SectorId = (protoBrief != null && protoBrief.SectorId > 0)
                    ? protoBrief.SectorId
                    : (g?.DefaultSectorId ?? GameConst.FallbackSectorId),
            };
        }

        /// <summary>直接更新当前玩家档案中的欢乐豆余额</summary>
        public static void SetBeans(long beans)
        {
            // 1. 若玩家档案已初始化，则覆盖其欢乐豆字段
            if (Brief != null)
            {
                Brief.Beans = beans;
            }
        }
    }
}
