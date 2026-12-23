--[[
 功能：72 逻辑小时五子棋棋谱回放数据模型，保存历史对局摘要列表与当前加载的复盘动作序列。
--]]
local ReplayModel = {
    list = {},
    currentSummary = nil,
    currentActions = {},
}

--- 清空历史棋谱与当前复盘数据
function ReplayModel.Reset()
    -- 1. 重置历史列表、选中摘要与当前动作序列
    ReplayModel.list = {}
    ReplayModel.currentSummary = nil
    ReplayModel.currentActions = {}
end

return ReplayModel
