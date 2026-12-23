--[[
 功能：分布式逻辑时钟模块数据模型，保存服务端逻辑时钟偏移量与当前推算时间戳。
--]]
local Helper = CS.SimpleRustActor.UIRuntimeHelper

local ClockModel = {
    serverTimeOffset = 0,
    clockNow = 0,
}

--- 复位时钟偏移量并以本机当前时间初始化
function ClockModel.Reset()
    -- 1. 清零偏移量并读取当前 UTC 毫秒时间戳
    ClockModel.serverTimeOffset = 0
    ClockModel.clockNow = Helper.NowUnixMs()
end

--- 用服务端下发逻辑时间戳校准偏移量
function ClockModel.SyncServerTime(serverMs)
    -- 1. 过滤非正时间戳并更新偏移差值
    if serverMs and serverMs > 0 then
        ClockModel.serverTimeOffset = serverMs - Helper.NowUnixMs()
        ClockModel.clockNow = serverMs
        return true
    end
    return false
end

--- 按当前偏移量推进本地逻辑时间
function ClockModel.RefreshNow()
    ClockModel.clockNow = Helper.NowUnixMs() + ClockModel.serverTimeOffset
end

--- 格式化输出 Asia/Shanghai 时区的逻辑时间文本
function ClockModel.GetLogicalTimeText()
    return Helper.FormatShanghaiTime(ClockModel.clockNow, "yyyy/MM/dd HH:mm:ss")
end

return ClockModel
