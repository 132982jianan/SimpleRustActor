--[[
 功能：由 protobuf/导出协议.bat 自动生成的客户端协议常量与 MsgId -> Proto 类型映射总表（请勿手动修改）。
      对应二进制描述符：Proto/game_proto.pb.bytes
--]]
local ProtoDefs = {}

-- 来源: chat.proto
ProtoDefs.ChatChannel = {
    ChatUnknown = 0, -- 未知频道
    ChatRoom = 2, -- 对局房间全员频道
}

-- 来源: common.proto
ProtoDefs.LoginType = {
    LoginUnknown = 0, -- 未知登录方式
    LoginDebug = 1, -- 调试登录（直接通过 loginName 生成账号）
}

-- 来源: error.proto
ProtoDefs.ErrorCode = {
    ErrOk = 0, -- 成功
    ErrUnknown = 1, -- 未知错误
    ErrInvalidParam = 2, -- 请求参数非法
    ErrNotLoggedIn = 3, -- 玩家尚未登录
    ErrServerBusy = 4, -- 服务繁忙或节点不可用
    LoginAlreadyLogin = 100, -- 账号已在其他设备登录（已触发旧连接互踢，请重新登录）
    LoginInvalidAccount = 101, -- 登录账号名不合法
    LoginSectorNotFound = 102, -- 目标区服不存在
    BeanNotEnough = 200, -- 豆子余额不足
    MatchAlreadyInQueue = 201, -- 玩家已在匹配队列中
    MatchNotInQueue = 202, -- 玩家当前不在匹配队列中
    MatchAlreadyInRoom = 203, -- 玩家当前正在对局房间中
    GomokuRoomNotFound = 300, -- 五子棋房间不存在或已结束
    GomokuNotYourTurn = 301, -- 当前尚未轮到己方落子
    GomokuCellOccupied = 302, -- 目标棋格已有棋子
    GomokuOutOfBounds = 303, -- 落子坐标超出 0~14 棋盘范围
    GomokuAlreadyFinished = 304, -- 对局已经结束
    GomokuDrawAlreadyPending = 305, -- 已有待处理的求和申请
    GomokuDrawNoPending = 306, -- 当前没有待处理的求和申请
    ChatEmptyContent = 400, -- 聊天内容不能为空
    ChatTooLong = 401, -- 聊天内容超过长度限制
    ChatNotInRoom = 403, -- 未在房间内无法在房间频道发言
    ShopDailyLimit = 800, -- 当日限购已用完
    ShopOfferChanged = 801, -- 商品、日期或购买次数已变化
    GomokuReplayUnavailable = 900, -- 棋谱已过期、不存在或当前玩家无权查看
}

-- 来源: gomoku.proto
ProtoDefs.GomokuPieceColor = {
    GomokuPieceNone = 0, -- 空位/无颜色
    GomokuPieceBlack = 1, -- 黑棋（先手）
    GomokuPieceWhite = 2, -- 白棋（后手）
}

-- 来源: gomoku.proto
ProtoDefs.GomokuGameOverReason = {
    GomokuGameOverNone = 0, -- 未结束
    GomokuGameOverFiveInRow = 1, -- 五子连珠获胜
    GomokuGameOverResign = 2, -- 一方主动认输
    GomokuGameOverDrawAgree = 3, -- 双方协议和棋
    GomokuGameOverBoardFull = 4, -- 棋盘 225 格满子判和
}

-- 来源: gomoku.proto
ProtoDefs.GomokuReplayActionKind = {
    GomokuReplayUnknown = 0, -- 未指定
    GomokuReplayMove = 1, -- 落子
    GomokuReplayResign = 2, -- 认输
    GomokuReplayOfferDraw = 3, -- 发起求和
    GomokuReplayRejectDraw = 4, -- 拒绝求和
    GomokuReplayAcceptDraw = 5, -- 同意求和
}

-- 来源: login.proto
ProtoDefs.LogoutReason = {
    LogoutNormal = 0, -- 正常登出
    LogoutOtherLogin = 1, -- 其他设备顶号互踢
    LogoutServerShutdown = 2, -- 服务端关闭维护
    LogoutTimeout = 3, -- 连接超时断开
}

-- 来源: msgId.proto
ProtoDefs.MsgId = {
    MsgNone = 0, -- 无效消息占位
    MsgHeartBeatReq = 101, -- 心跳请求
    MsgHeartBeatResp = 102, -- 心跳响应
    MsgAccountLoginReq = 103, -- 账号登录请求
    MsgAccountLoginResp = 104, -- 账号登录响应
    MsgSectorListReq = 105, -- 获取区服列表请求
    MsgSectorListResp = 106, -- 获取区服列表响应
    MsgPlayerLoginReq = 107, -- 选服进入游戏请求
    MsgPlayerLoginResp = 108, -- 选服进入游戏响应
    MsgAccountFailPush = 150, -- 账号登录失败推送
    MsgAccountLogoutPush = 152, -- 账号登出或互踢推送
    MsgPlayerLoginFinishPush = 154, -- 角色登录完成推送
    MsgPlayerInfoPush = 156, -- 玩家信息变动同步推送
    MsgGameTimeSyncPush = 158, -- GM 调时同步推送
    MsgPlayerDayChangedPush = 162, -- 玩家业务日期变化推送
    MsgGomokuMatchStartReq = 201, -- 开始五子棋快速匹配请求
    MsgGomokuMatchStartResp = 202, -- 开始五子棋快速匹配响应
    MsgGomokuMatchCancelReq = 203, -- 取消五子棋快速匹配请求
    MsgGomokuMatchCancelResp = 204, -- 取消五子棋快速匹配响应
    MsgGomokuMatchSuccessPush = 250, -- 五子棋匹配成功推送
    MsgGomokuMoveReq = 301, -- 五子棋落子请求
    MsgGomokuMoveResp = 302, -- 五子棋落子响应
    MsgGomokuResignReq = 303, -- 五子棋认输请求
    MsgGomokuResignResp = 304, -- 五子棋认输响应
    MsgGomokuDrawOfferReq = 305, -- 五子棋发起求和请求
    MsgGomokuDrawOfferResp = 306, -- 五子棋发起求和响应
    MsgGomokuDrawRespondReq = 307, -- 五子棋回应求和请求
    MsgGomokuDrawRespondResp = 308, -- 五子棋回应求和响应
    MsgGomokuRoomSnapshotPush = 350, -- 五子棋全量房间快照推送
    MsgGomokuMovePush = 352, -- 五子棋落子广播推送
    MsgGomokuDrawOfferPush = 354, -- 收到对手求和推送
    MsgGomokuDrawResultPush = 356, -- 求和结果推送
    MsgGomokuGameOverPush = 358, -- 五子棋对局结束结算推送
    MsgGomokuPlayerStatusPush = 360, -- 五子棋对手在线状态变更推送
    MsgChatSendReq = 401, -- 发送房间聊天请求
    MsgChatSendResp = 402, -- 发送房间聊天响应
    MsgChatHistoryReq = 403, -- 获取房间历史聊天记录请求
    MsgChatHistoryResp = 404, -- 获取房间历史聊天记录响应
    MsgChatMessagePush = 450, -- 新房间聊天消息推送
    MsgRankListReq = 701, -- 获取排行榜请求（积分榜 / 豆子榜）
    MsgRankListResp = 702, -- 获取排行榜响应
    MsgShopListReq = 801, -- 查询商城货架请求
    MsgShopListResp = 802, -- 商城商品与玩家当日额度响应
    MsgShopBuyReq = 803, -- 免费领豆或模拟购豆请求
    MsgShopBuyResp = 804, -- 购买结果响应
    MsgShopShelfPush = 850, -- 同步商城商品与今日额度推送
    MsgGomokuReplayListReq = 901, -- 五子棋 72h 历史列表请求
    MsgGomokuReplayListResp = 902, -- 五子棋 72h 历史列表响应
    MsgGomokuReplayPlayReq = 903, -- 五子棋完整棋谱请求
    MsgGomokuReplayPlayResp = 904, -- 五子棋完整棋谱响应
}

-- 来源: rank.proto
ProtoDefs.RankType = {
    RankUnknown = 0, -- 未指定（默认按积分榜处理）
    RankScore = 1, -- 积分排行榜
    RankBeans = 2, -- 豆子排行榜
}

-- MsgId -> Protobuf 完整消息类型名映射表（供 NetClient 自动编解码，消除业务层字符串硬编码）
ProtoDefs.MsgType = {
    [101] = "proto.HeartBeatReq", -- MsgHeartBeatReq
    [102] = "proto.HeartBeatResp", -- MsgHeartBeatResp
    [103] = "proto.AccountLoginReq", -- MsgAccountLoginReq
    [104] = "proto.AccountLoginResp", -- MsgAccountLoginResp
    [105] = "proto.SectorListReq", -- MsgSectorListReq
    [106] = "proto.SectorListResp", -- MsgSectorListResp
    [107] = "proto.PlayerLoginReq", -- MsgPlayerLoginReq
    [108] = "proto.PlayerLoginResp", -- MsgPlayerLoginResp
    [150] = "proto.AccountFailPush", -- MsgAccountFailPush
    [152] = "proto.AccountLogoutPush", -- MsgAccountLogoutPush
    [154] = "proto.PlayerLoginFinishPush", -- MsgPlayerLoginFinishPush
    [156] = "proto.PlayerInfoPush", -- MsgPlayerInfoPush
    [158] = "proto.GameTimeSyncPush", -- MsgGameTimeSyncPush
    [162] = "proto.PlayerDayChangedPush", -- MsgPlayerDayChangedPush
    [201] = "proto.GomokuMatchStartReq", -- MsgGomokuMatchStartReq
    [202] = "proto.GomokuMatchStartResp", -- MsgGomokuMatchStartResp
    [203] = "proto.GomokuMatchCancelReq", -- MsgGomokuMatchCancelReq
    [204] = "proto.GomokuMatchCancelResp", -- MsgGomokuMatchCancelResp
    [250] = "proto.GomokuMatchSuccessPush", -- MsgGomokuMatchSuccessPush
    [301] = "proto.GomokuMoveReq", -- MsgGomokuMoveReq
    [302] = "proto.GomokuMoveResp", -- MsgGomokuMoveResp
    [303] = "proto.GomokuResignReq", -- MsgGomokuResignReq
    [304] = "proto.GomokuResignResp", -- MsgGomokuResignResp
    [305] = "proto.GomokuDrawOfferReq", -- MsgGomokuDrawOfferReq
    [306] = "proto.GomokuDrawOfferResp", -- MsgGomokuDrawOfferResp
    [307] = "proto.GomokuDrawRespondReq", -- MsgGomokuDrawRespondReq
    [308] = "proto.GomokuDrawRespondResp", -- MsgGomokuDrawRespondResp
    [350] = "proto.GomokuRoomSnapshotPush", -- MsgGomokuRoomSnapshotPush
    [352] = "proto.GomokuMovePush", -- MsgGomokuMovePush
    [354] = "proto.GomokuDrawOfferPush", -- MsgGomokuDrawOfferPush
    [356] = "proto.GomokuDrawResultPush", -- MsgGomokuDrawResultPush
    [358] = "proto.GomokuGameOverPush", -- MsgGomokuGameOverPush
    [360] = "proto.GomokuPlayerStatusPush", -- MsgGomokuPlayerStatusPush
    [401] = "proto.ChatSendReq", -- MsgChatSendReq
    [402] = "proto.ChatSendResp", -- MsgChatSendResp
    [403] = "proto.ChatHistoryReq", -- MsgChatHistoryReq
    [404] = "proto.ChatHistoryResp", -- MsgChatHistoryResp
    [450] = "proto.ChatMessagePush", -- MsgChatMessagePush
    [701] = "proto.RankListReq", -- MsgRankListReq
    [702] = "proto.RankListResp", -- MsgRankListResp
    [801] = "proto.ShopListReq", -- MsgShopListReq
    [802] = "proto.ShopListResp", -- MsgShopListResp
    [803] = "proto.ShopBuyReq", -- MsgShopBuyReq
    [804] = "proto.ShopBuyResp", -- MsgShopBuyResp
    [850] = "proto.ShopShelfPush", -- MsgShopShelfPush
    [901] = "proto.GomokuReplayListReq", -- MsgGomokuReplayListReq
    [902] = "proto.GomokuReplayListResp", -- MsgGomokuReplayListResp
    [903] = "proto.GomokuReplayPlayReq", -- MsgGomokuReplayPlayReq
    [904] = "proto.GomokuReplayPlayResp", -- MsgGomokuReplayPlayResp
}

return ProtoDefs
