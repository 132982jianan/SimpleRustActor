--[[
 功能：五子棋房间数据模型，保存棋盘网格、双方座位、当前回合、最新落子、求和与终局结算数据。
--]]
local ConfigManager = require("Config.ConfigManager")
local ProtoDefs = require("Proto.ProtoDefs")
local PlayerModel = require("Modules.Player.model.PlayerModel")

local GomokuModel = {}

--- 复位五子棋房间全部状态为初始空棋盘
function GomokuModel.Reset()
    -- 1. 从 Luban 全局配置读取默认棋盘边长并初始化空棋盘
    local g = ConfigManager.Global()
    local bSize = g and g.boardSize or 15

    GomokuModel.roomId = 0
    GomokuModel.boardSize = bSize
    GomokuModel.board = {}
    for i = 1, bSize * bSize do
        GomokuModel.board[i] = 0
    end

    -- 2. 复位座位、回合、手数、求和与终局结算状态
    GomokuModel.seats = {}
    GomokuModel.myColor = 0
    GomokuModel.currentTurn = ProtoDefs.GomokuPieceColor.GomokuPieceBlack
    GomokuModel.lastMove = nil
    GomokuModel.totalSteps = 0
    GomokuModel.finished = false
    GomokuModel.pendingDrawOfferBy = 0
    GomokuModel.incomingDrawFrom = nil
    GomokuModel.gameOver = nil
end

--- 查询当前登录玩家在本局中的执子颜色（1=黑 2=白 0=未知）
function GomokuModel.GetMyColor()
    -- 1. 优先从房间座位列表中按本机玩家 ID 匹配执子颜色
    local myId = PlayerModel.GetPlayerId()
    if myId ~= 0 then
        for i = 1, #GomokuModel.seats do
            if GomokuModel.seats[i].playerId == myId then
                return GomokuModel.seats[i].color or 0
            end
        end
    end

    -- 2. 若座位快照尚未就绪，回退使用匹配成功推送中的己方执子色
    return GomokuModel.myColor or 0
end

--- 判断当前是否轮到本机玩家落子
function GomokuModel.IsMyTurn()
    -- 1. 读取己方执子色并校验对局未终局且轮次匹配
    local myColor = GomokuModel.GetMyColor()
    return (not GomokuModel.finished) and myColor ~= 0 and GomokuModel.currentTurn == myColor
end

--- 读取棋盘坐标 (x, y) 处棋子颜色（0=空 1=黑 2=白）
function GomokuModel.GetStoneAt(x, y)
    -- 1. 计算一维数组索引并返回该格棋子颜色
    local idx = y * GomokuModel.boardSize + x + 1
    return GomokuModel.board[idx] or 0
end

--- 写入棋盘坐标 (x, y) 处棋子颜色
function GomokuModel.SetStoneAt(x, y, color)
    -- 1. 计算一维数组索引并写入目标棋子颜色
    local idx = y * GomokuModel.boardSize + x + 1
    GomokuModel.board[idx] = color
end

return GomokuModel
