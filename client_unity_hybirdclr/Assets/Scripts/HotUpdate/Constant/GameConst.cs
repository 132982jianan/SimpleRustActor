namespace SimpleRustActor.HotUpdate.Constant
{
    /*
     功能：客户端交互节拍、默认随机账号与界面展示常量总表（业务可调数值一律读取 Luban ConfigManager）。
     */
    public static class GameConst
    {
        public const float ToastDurationSeconds = 3.6f;
        public const float ToastFadeDurationSeconds = 0.35f;
        public const float ToastStackOffsetY = 56f;
        public const float ToastInitialOffsetY = -76f;

        public const float ClockTickIntervalSeconds = 1.0f;
        public const float ReplayAutoPlayIntervalSeconds = 0.6f;

        public const string RandomAccountPrefix = "棋客_";
        public const int RandomAccountMinNumber = 1000;
        public const int RandomAccountMaxNumber = 9999;
        public const int AccountMaxLength = 32;

        // 棋盘格子交互尺寸常量（房间主棋盘 / 回放棋盘）
        public const float RoomBoardPixelSize = 536f;
        public const float ReplayBoardPixelSize = 392f;
        public const float StoneSizeFactor = 0.86f;
        public const float LastMoveDotSizeFactor = 0.30f;

        // 兜底默认值（仅在配置表极端缺失时使用）
        public const int FallbackBoardSize = 15;
        public const int FallbackSectorId = 1;
        public const string FallbackSectorName = "1服";
        public const int FallbackInitScore = 1000;
        public const long FallbackMatchEntryFee = 50;
        public const int FallbackScoreWinDelta = 10;
        public const int FallbackScoreLoseDelta = -10;
        public const int FallbackReplayRetentionHours = 72;
        public const int FallbackChatHistoryLimit = 50;
        public const int FallbackChatMaxContentLen = 200;
        public const int FallbackRankDefaultLimit = 50;

        public const int FenPerYuan = 100;
    }
}
