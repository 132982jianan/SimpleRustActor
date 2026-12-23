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

        public static void Reset()
        {
            Brief = null;
        }

        public static long GetPlayerId()
        {
            return Brief?.PlayerId ?? 0L;
        }

        public static void SetBrief(PlayerBrief protoBrief)
        {
            var g = ConfigManager.Global;
            var stats = protoBrief?.GomokuStats;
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

        public static void SetBeans(long beans)
        {
            if (Brief != null)
            {
                Brief.Beans = beans;
            }
        }
    }
}
