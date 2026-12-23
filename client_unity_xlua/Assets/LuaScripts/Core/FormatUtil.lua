--[[
 功能：通用展示文案与字符串格式化工具类（集中承载价格、积分增减、终局原因、棋谱步骤与空白裁剪等无状态工具方法）。
--]]
local FormatUtil = {}

--- 去除字符串首尾空白字符
function FormatUtil.Trim(str)
    -- 1. 过滤空值并裁去首尾连续空白
    if not str then return "" end
    return (str:gsub("^%s+", ""):gsub("%s+$", ""))
end

--- 将商品模拟价格（分）格式化为展示文本
function FormatUtil.FormatPriceFen(fen)
    -- 1. 0 分按免费展示
    if not fen or fen == 0 then
        return "免费"
    end

    -- 2. 非免费档按两位小数人民币格式输出
    return string.format("¥%.2f（模拟）", fen / 100.0)
end

--- 将带符号数值（如积分增减）格式化为 +N / -N 文本
function FormatUtil.FormatSignedInt(val)
    -- 1. 非负数前置加号，负数直接转为字符串输出
    local n = val or 0
    if n >= 0 then
        return "+" .. tostring(n)
    end
    return tostring(n)
end

--- 将五子棋终局原因枚举转换为中文说明
function FormatUtil.FormatGameOverReason(reason, boardSize)
    -- 1. 按 GomokuGameOverReason 枚举值匹配中文描述
    if reason == 1 then
        return "五子连珠获胜"
    elseif reason == 2 then
        return "一方主动认输"
    elseif reason == 3 then
        return "双方协议和棋"
    elseif reason == 4 then
        local size = boardSize or 15
        return string.format("棋盘 %d 格满子判和", size * size)
    end

    -- 2. 未知枚举值返回通用文案
    return "对局结束"
end

--- 将棋谱回放单步动作格式化为可读中文描述
function FormatUtil.FormatReplayAction(stepIndex, action)
    -- 1. 第 0 步固定展示开局初始棋盘
    if not stepIndex or stepIndex <= 0 then
        return "开局初始棋盘"
    end
    if not action then
        return ""
    end

    -- 2. 按执子颜色与动作类型拼装步骤文案
    local side = (action.color == 1) and "黑棋" or "白棋"
    if action.kind == 1 then
        return string.format("第 %d 步：%s 落子 (%d, %d)", stepIndex, side, action.x or 0, action.y or 0)
    elseif action.kind == 2 then
        return string.format("第 %d 步：%s 认输", stepIndex, side)
    elseif action.kind == 3 then
        return string.format("第 %d 步：%s 发起求和", stepIndex, side)
    elseif action.kind == 4 then
        return string.format("第 %d 步：%s 拒绝求和", stepIndex, side)
    elseif action.kind == 5 then
        return string.format("第 %d 步：%s 同意和棋", stepIndex, side)
    end
    return ""
end

return FormatUtil
