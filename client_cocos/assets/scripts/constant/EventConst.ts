/**
 * 客户端内部领域事件名称常量总表（1:1 对齐 client_unity_xlua/Assets/LuaScripts/Constant/EventConst.lua，
 * 统一以 Event 结尾，消除魔法字符串硬编码）。
 */
export const EventConst = {
    // 网络与会话生命周期事件
    NetDisconnectedEvent: 'NetDisconnectedEvent',
    SessionResetEvent: 'SessionResetEvent',

    // 分布式逻辑时钟事件
    ClockUpdatedEvent: 'ClockUpdatedEvent',

    // 玩家档案与资产事件
    PlayerUpdatedEvent: 'PlayerUpdatedEvent',

    // 登录与进房路由事件
    LoginStateChangedEvent: 'LoginStateChangedEvent',
    LoginEnterRoomEvent: 'LoginEnterRoomEvent',

    // 大厅与快速匹配事件
    MatchUpdatedEvent: 'MatchUpdatedEvent',
    MatchSuccessEvent: 'MatchSuccessEvent',

    // 五子棋对弈与房间聊天事件
    RoomUpdatedEvent: 'RoomUpdatedEvent',
    ChatUpdatedEvent: 'ChatUpdatedEvent',

    // 棋亭商城事件
    ShopUpdatedEvent: 'ShopUpdatedEvent',

    // 全服双维度排行榜事件
    RankUpdatedEvent: 'RankUpdatedEvent',

    // 72 逻辑小时棋谱回放事件
    ReplayListUpdatedEvent: 'ReplayListUpdatedEvent',
    ReplayActionsUpdatedEvent: 'ReplayActionsUpdatedEvent',
} as const;

export type EventName = (typeof EventConst)[keyof typeof EventConst];
