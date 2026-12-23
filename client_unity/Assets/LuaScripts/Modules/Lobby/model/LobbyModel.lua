--[[
 功能：大厅与快速匹配数据模型，记录当前是否在匹配队列及队列人数。
--]]
local LobbyModel = {
    matching = false,
    queueSize = 0,
}

--- 复位匹配队列状态
function LobbyModel.Reset()
    LobbyModel.matching = false
    LobbyModel.queueSize = 0
end

return LobbyModel
