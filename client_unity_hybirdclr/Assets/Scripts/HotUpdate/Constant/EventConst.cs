namespace SimpleRustActor.HotUpdate.Constant
{
    /*
     功能：客户端内部领域事件名称常量总表（统一以 Event 结尾，见名知意，对标 client_unity_xlua/Constant/EventConst.lua）。
     */
    public static class EventConst
    {
        // 网络与会话生命周期事件
        public const string NetDisconnectedEvent = "NetDisconnectedEvent";
        public const string SessionResetEvent = "SessionResetEvent";

        // 分布式逻辑时钟事件
        public const string ClockUpdatedEvent = "ClockUpdatedEvent";

        // 玩家档案与资产事件
        public const string PlayerUpdatedEvent = "PlayerUpdatedEvent";

        // 登录与进房路由事件
        public const string LoginStateChangedEvent = "LoginStateChangedEvent";
        public const string LoginEnterRoomEvent = "LoginEnterRoomEvent";

        // 大厅与快速匹配事件
        public const string MatchUpdatedEvent = "MatchUpdatedEvent";
        public const string MatchSuccessEvent = "MatchSuccessEvent";

        // 五子棋对弈与房间聊天事件
        public const string RoomUpdatedEvent = "RoomUpdatedEvent";
        public const string ChatUpdatedEvent = "ChatUpdatedEvent";

        // 棋亭商城事件
        public const string ShopUpdatedEvent = "ShopUpdatedEvent";

        // 全服双维度排行榜事件
        public const string RankUpdatedEvent = "RankUpdatedEvent";

        // 72 逻辑小时棋谱回放事件
        public const string ReplayListUpdatedEvent = "ReplayListUpdatedEvent";
        public const string ReplayActionsUpdatedEvent = "ReplayActionsUpdatedEvent";
    }
}
