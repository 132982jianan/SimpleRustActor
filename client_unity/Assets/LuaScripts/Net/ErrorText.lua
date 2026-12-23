--[[
 功能：服务端业务错误码中文文案映射表（接入 Luban GlobalConfig.chatMaxContentLen 动态拼装字数上限提示）。
--]]
local ProtoDefs = require("Proto.ProtoDefs")
local ConfigManager = require("Config.ConfigManager")

local E = ProtoDefs.ErrorCode
local ErrorText = {}

--- 根据服务端返回的 ErrorCode 数值获取可读中文提示
function ErrorText.Get(code)
    -- 1. 过滤空值并构造包含动态配置参数的映射表
    if code == nil then return "未知错误" end
    local map = ErrorText._BuildMap()

    -- 2. 查表返回中文文案
    return map[code] or ("错误码 " .. tostring(code))
end

--- 构建完整 ErrorCode -> 中文提示字典
function ErrorText._BuildMap()
    -- 1. 从 Luban 全局配置读取聊天单条最大字数
    local g = ConfigManager.Global()
    local maxLen = g and g.chatMaxContentLen or 200

    -- 2. 返回全量错误码映射表
    return {
        [E.ErrOk] = "成功",
        [E.ErrUnknown] = "未知错误",
        [E.ErrInvalidParam] = "请求参数非法",
        [E.ErrNotLoggedIn] = "尚未登录",
        [E.ErrServerBusy] = "服务繁忙，请稍后再试",
        [E.LoginAlreadyLogin] = "账号已在其他设备登录，已触发互踢，请再次点击登录",
        [E.LoginInvalidAccount] = "登录账号名不合法",
        [E.LoginSectorNotFound] = "目标区服不存在",
        [E.BeanNotEnough] = "欢乐豆余额不足（可在商城免费领取或购买）",
        [E.MatchAlreadyInQueue] = "已在匹配队列中",
        [E.MatchNotInQueue] = "当前不在匹配队列中",
        [E.MatchAlreadyInRoom] = "当前正在对局中",
        [E.GomokuRoomNotFound] = "五子棋房间不存在或已结束",
        [E.GomokuNotYourTurn] = "尚未轮到你落子",
        [E.GomokuCellOccupied] = "该落点已有棋子",
        [E.GomokuOutOfBounds] = "落子坐标越界",
        [E.GomokuAlreadyFinished] = "对局已结束",
        [E.GomokuDrawAlreadyPending] = "已有待处理的求和请求",
        [E.GomokuDrawNoPending] = "当前没有待回应的求和请求",
        [E.ChatEmptyContent] = "聊天内容不能为空",
        [E.ChatTooLong] = string.format("聊天内容超过 %d 字上限", maxLen),
        [E.ChatNotInRoom] = "未在房间内无法发言",
        [E.ShopDailyLimit] = "今日限购次数已用完",
        [E.ShopOfferChanged] = "商品或日期已刷新，请确认后重试",
        [E.GomokuReplayUnavailable] = "棋谱已过期或无权查看",
    }
end

return ErrorText
