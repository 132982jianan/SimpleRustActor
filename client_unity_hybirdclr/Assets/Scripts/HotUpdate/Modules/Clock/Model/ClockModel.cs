using SimpleRustActor.AOT.Constant;
using SimpleRustActor.AOT.Core;

namespace SimpleRustActor.HotUpdate.Modules.Clock
{
    /*
     功能：分布式逻辑时钟数据模型，维护服务端逻辑时间偏移量与当前逻辑时间戳。
     */
    public static class ClockModel
    {
        public static long ServerTimeOffset { get; private set; }
        public static long ClockNow { get; private set; }

        public static void Reset()
        {
            ServerTimeOffset = 0;
            ClockNow = UIRuntimeHelper.NowUnixMs();
        }

        public static bool SyncServerTime(long serverMs)
        {
            if (serverMs <= 0) return false;
            ServerTimeOffset = serverMs - UIRuntimeHelper.NowUnixMs();
            ClockNow = serverMs;
            return true;
        }

        public static void RefreshNow()
        {
            ClockNow = UIRuntimeHelper.NowUnixMs() + ServerTimeOffset;
        }

        public static string GetLogicalTimeText()
        {
            return UIRuntimeHelper.FormatShanghaiTime(ClockNow, TimeConst.DateTimeFormat);
        }
    }
}
