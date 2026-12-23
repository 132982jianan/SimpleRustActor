--[[
 功能：五子棋房间对局控制器，负责房间快照恢复、落子广播、求和协商、认输、对手在线状态与终局结算。
--]]
local EventBus = require("Core.EventBus")
local EventConst = require("Constant.EventConst")
local ScreenConst = require("Constant.ScreenConst")
local UIWindowConst = require("Constant.UIWindowConst")
local UIManager = require("Core.UIManager")
local ToastManager = require("Core.ToastManager")
local ConfigManager = require("Config.ConfigManager")
local NetClient = require("Net.NetClient")
local ErrorText = require("Net.ErrorText")
local ProtoDefs = require("Proto.ProtoDefs")

local GomokuModel = require("Modules.Gomoku.model.GomokuModel")
local GomokuApi = require("Modules.Gomoku.api.GomokuApi")
local PlayerModel = require("Modules.Player.model.PlayerModel")
local LoginModel = require("Modules.Login.model.LoginModel")
local LoginCtrl = require("Modules.Login.ctrl.LoginCtrl")
local ChatCtrl = require("Modules.Chat.ctrl.ChatCtrl")

local M = ProtoDefs.MsgId
local E = ProtoDefs.ErrorCode

local GomokuCtrl = {}

-- ==================== 生命周期函数 ====================

--- 初始化五子棋模块：统一注册本模块 UI、内部事件与全部网络消息处理器
function GomokuCtrl.Init()
    -- 1. 复位房间状态
    GomokuModel.Reset()

    -- 2. 注册内部领域事件监听（_OnEventXxx）
    EventBus.On(EventConst.LoginEnterRoomEvent, GomokuCtrl._OnEventLoginEnterRoom)
    EventBus.On(EventConst.MatchSuccessEvent, GomokuCtrl._OnEventMatchSuccess)
    EventBus.On(EventConst.SessionResetEvent, GomokuCtrl._OnEventSessionReset)

    -- 3. 注册服务端网络消息处理器（_OnMsgXxx）
    NetClient.AddMsgListener(M.MsgGomokuRoomSnapshotPush, GomokuCtrl._OnMsgRoomSnapshotPush)
    NetClient.AddMsgListener(M.MsgGomokuMoveResp, GomokuCtrl._OnMsgMoveResp)
    NetClient.AddMsgListener(M.MsgGomokuMovePush, GomokuCtrl._OnMsgMovePush)
    NetClient.AddMsgListener(M.MsgGomokuResignResp, GomokuCtrl._OnMsgResignResp)
    NetClient.AddMsgListener(M.MsgGomokuDrawOfferResp, GomokuCtrl._OnMsgDrawOfferResp)
    NetClient.AddMsgListener(M.MsgGomokuDrawOfferPush, GomokuCtrl._OnMsgDrawOfferPush)
    NetClient.AddMsgListener(M.MsgGomokuDrawRespondResp, GomokuCtrl._OnMsgDrawRespondResp)
    NetClient.AddMsgListener(M.MsgGomokuDrawResultPush, GomokuCtrl._OnMsgDrawResultPush)
    NetClient.AddMsgListener(M.MsgGomokuPlayerStatusPush, GomokuCtrl._OnMsgPlayerStatusPush)
    NetClient.AddMsgListener(M.MsgGomokuGameOverPush, GomokuCtrl._OnMsgGameOverPush)
end

-- ==================== 外部业务方法 ====================

--- 向服务端发起落子请求（前端前置校验轮次与空位）
function GomokuCtrl.PlaceStone(x, y)
    -- 1. 非己方回合或目标已有子时直接拦截
    if not GomokuModel.IsMyTurn() then return end
    if GomokuModel.GetStoneAt(x, y) ~= 0 then return end

    -- 2. 上行落子坐标请求
    GomokuApi.Move(x, y)
end

--- 主动发起认输请求
function GomokuCtrl.Resign()
    -- 1. 上行认输请求协议
    GomokuApi.Resign()
end

--- 发起协议求和请求
function GomokuCtrl.OfferDraw()
    -- 1. 上行求和请求协议
    GomokuApi.OfferDraw()
end

--- 回应对手求和请求（accept=true 同意和棋，false 拒绝继续）
function GomokuCtrl.RespondDraw(accept)
    -- 1. 上行求和回应协议
    GomokuApi.RespondDraw(accept)
end

--- 终局后清理房间数据并返回大厅
function GomokuCtrl.ReturnLobby()
    -- 1. 复位五子棋房间模型数据
    GomokuModel.Reset()

    -- 2. 切换顶层主页面回大厅
    LoginCtrl.SwitchScreen(ScreenConst.Lobby)
end

-- ==================== 内部领域事件回调（_OnEventXxx） ====================

--- 处理登录断线重连进房事件：仅在房间号变更时复位旧模型并切入对局界面
function GomokuCtrl._OnEventLoginEnterRoom(roomId)
    -- 1. 若尚未收到该房间的全量快照，则先复位旧房间状态并记录目标房间号
    local targetRoomId = roomId or 0
    if GomokuModel.roomId ~= targetRoomId then
        GomokuModel.Reset()
        GomokuModel.roomId = targetRoomId
    end

    -- 2. 切入五子棋对弈界面或触发当前房间视图刷新
    if LoginModel.screen ~= ScreenConst.Room then
        LoginCtrl.SwitchScreen(ScreenConst.Room)
    else
        EventBus.Emit(EventConst.RoomUpdatedEvent)
    end
end

--- 处理快速匹配成功事件：避免覆盖先到达的房间快照，记录己方执子色并切入对局界面
function GomokuCtrl._OnEventMatchSuccess(push)
    -- 1. 仅当匹配房间号与当前已加载快照不同时才复位旧房间数据（服务端可能先推 RoomSnapshot 再推 MatchSuccess）
    local targetRoomId = push.roomId or 0
    if GomokuModel.roomId ~= targetRoomId then
        GomokuModel.Reset()
        GomokuModel.roomId = targetRoomId
    end
    if push.myColor and push.myColor > 0 then
        GomokuModel.myColor = push.myColor
    end
    GomokuModel.gameOver = nil

    -- 2. 切入五子棋对弈界面或通知已打开的房间视图刷新
    if LoginModel.screen ~= ScreenConst.Room then
        LoginCtrl.SwitchScreen(ScreenConst.Room)
    else
        EventBus.Emit(EventConst.RoomUpdatedEvent)
    end
end

--- 处理会话重置事件：清空房间状态数据
function GomokuCtrl._OnEventSessionReset()
    -- 1. 复位房间模型全部状态
    GomokuModel.Reset()
end

-- ==================== 内部网络消息回调（_OnMsgXxx） ====================

--- 处理房间全量快照推送：完整还原棋盘、座位、回合、求和状态与房聊历史
function GomokuCtrl._OnMsgRoomSnapshotPush(snap)
    -- 1. 解析并还原棋盘边长与一维棋格数组
    local g = ConfigManager.Global()
    local defaultSize = g and g.boardSize or 15
    GomokuModel.roomId = snap.roomId or 0

    local rawBoard = snap.board or {}
    local inferred = math.floor(math.sqrt(#rawBoard) + 0.5)
    GomokuModel.boardSize = inferred > 0 and inferred or defaultSize
    GomokuModel.board = {}
    for i = 1, GomokuModel.boardSize * GomokuModel.boardSize do
        GomokuModel.board[i] = rawBoard[i] or 0
    end

    -- 2. 还原双方座位档案、执子颜色、最新落子与终局状态
    local seats = {}
    local rawPlayers = snap.players or {}
    for i = 1, #rawPlayers do
        local p = rawPlayers[i]
        local br = p.brief or {}
        seats[#seats + 1] = {
            playerId = br.playerId or 0,
            nickname = (br.nickname and br.nickname ~= "" and br.nickname) or "棋手",
            score = br.score or (g and g.initScore or 1000),
            beans = br.beans or 0,
            color = p.color or 0,
            online = p.online ~= false,
        }
    end
    GomokuModel.seats = seats
    GomokuModel.currentTurn = snap.currentTurn or ProtoDefs.GomokuPieceColor.GomokuPieceBlack
    GomokuModel.totalSteps = snap.totalSteps or 0
    GomokuModel.finished = snap.finished == true
    GomokuModel.pendingDrawOfferBy = snap.pendingDrawOfferBy or 0

    if snap.lastMove and snap.lastMove.step and snap.lastMove.step > 0 then
        GomokuModel.lastMove = {
            step = snap.lastMove.step or 0,
            x = snap.lastMove.x or 0,
            y = snap.lastMove.y or 0,
            color = snap.lastMove.color or 0,
        }
    else
        GomokuModel.lastMove = nil
    end

    -- 3. 检查是否存在对手发起的待回应求和请求
    local myId = PlayerModel.GetPlayerId()
    if GomokuModel.pendingDrawOfferBy ~= 0 and myId ~= 0 and GomokuModel.pendingDrawOfferBy ~= myId then
        local oppName = "对手"
        for i = 1, #seats do
            if seats[i].playerId == GomokuModel.pendingDrawOfferBy then
                oppName = seats[i].nickname
                break
            end
        end
        GomokuModel.incomingDrawFrom = {
            playerId = GomokuModel.pendingDrawOfferBy,
            nickname = oppName,
        }
    else
        GomokuModel.incomingDrawFrom = nil
    end

    -- 4. 委托聊天模块恢复近期历史，并刷新房间与求和弹窗视图
    ChatCtrl.LoadHistoryFromSnapshot(snap.recentChats)
    if LoginModel.screen ~= ScreenConst.Room then
        LoginCtrl.SwitchScreen(ScreenConst.Room)
    else
        EventBus.Emit(EventConst.RoomUpdatedEvent)
    end

    if GomokuModel.incomingDrawFrom then
        UIManager.ShowModal(UIWindowConst.DrawOfferModalUI)
    else
        UIManager.HideWindow(UIWindowConst.DrawOfferModalUI)
    end
end

--- 处理落子响应：校验服务端错误码
function GomokuCtrl._OnMsgMoveResp(resp)
    -- 1. 落子失败时弹出服务端错误提示
    if resp.code ~= E.ErrOk then
        ToastManager.Show(ErrorText.Get(resp.code), "error")
    end
end

--- 处理落子广播推送：写入棋格、更新红点手数与轮次
function GomokuCtrl._OnMsgMovePush(push)
    -- 1. 将本手落子写入本地棋盘并更新最新落子坐标
    if push.move then
        local x = push.move.x or 0
        local y = push.move.y or 0
        local color = push.move.color or 0
        GomokuModel.SetStoneAt(x, y, color)
        GomokuModel.lastMove = {
            step = push.move.step or (GomokuModel.totalSteps + 1),
            x = x,
            y = y,
            color = color,
        }
        GomokuModel.totalSteps = GomokuModel.lastMove.step
    end

    -- 2. 切换下一手轮次、清除失效求和态并刷新房间视图
    GomokuModel.currentTurn = push.nextTurn or 0
    GomokuModel.pendingDrawOfferBy = 0
    GomokuModel.incomingDrawFrom = nil
    UIManager.HideWindow(UIWindowConst.DrawOfferModalUI)
    EventBus.Emit(EventConst.RoomUpdatedEvent)
end

--- 处理认输响应：校验错误码
function GomokuCtrl._OnMsgResignResp(resp)
    -- 1. 认输请求失败时弹出错误提示
    if resp.code ~= E.ErrOk then
        ToastManager.Show(ErrorText.Get(resp.code), "error")
    end
end

--- 处理发起求和响应：记录己方求和状态或提示错误
function GomokuCtrl._OnMsgDrawOfferResp(resp)
    -- 1. 成功后标记待回应求和方并刷新按钮置灰态
    if resp.code == E.ErrOk then
        GomokuModel.pendingDrawOfferBy = PlayerModel.GetPlayerId()
        EventBus.Emit(EventConst.RoomUpdatedEvent)
        ToastManager.Show("求和请求已发出，等待对手回应...", "info")
        return
    end

    -- 2. 失败时弹出错误提示
    ToastManager.Show(ErrorText.Get(resp.code), "error")
end

--- 处理收到对手求和推送：弹出同意/拒绝确认框
function GomokuCtrl._OnMsgDrawOfferPush(push)
    -- 1. 记录求和发起方信息并刷新房间状态
    GomokuModel.pendingDrawOfferBy = push.fromPlayerId or 0
    GomokuModel.incomingDrawFrom = {
        playerId = push.fromPlayerId or 0,
        nickname = (push.fromNickname and push.fromNickname ~= "" and push.fromNickname) or "对手",
    }
    EventBus.Emit(EventConst.RoomUpdatedEvent)

    -- 2. 弹出求和确认弹窗
    UIManager.ShowModal(UIWindowConst.DrawOfferModalUI)
end

--- 处理回应求和响应：校验错误码
function GomokuCtrl._OnMsgDrawRespondResp(resp)
    -- 1. 回应求和失败时弹出错误提示
    if resp.code ~= E.ErrOk then
        ToastManager.Show(ErrorText.Get(resp.code), "error")
    end
end

--- 处理求和结果推送：清理求和弹窗并播报结果
function GomokuCtrl._OnMsgDrawResultPush(push)
    -- 1. 清除求和等待状态并关闭弹窗
    GomokuModel.pendingDrawOfferBy = 0
    GomokuModel.incomingDrawFrom = nil
    UIManager.HideWindow(UIWindowConst.DrawOfferModalUI)
    EventBus.Emit(EventConst.RoomUpdatedEvent)

    -- 2. 提示双方协议和棋或拒绝结果
    if push.accepted then
        ToastManager.Show("双方协议和棋！", "ok")
    else
        ToastManager.Show("对手拒绝了求和请求，对局继续", "info")
    end
end

--- 处理对手在线/离线状态变更推送：刷新座位在线标识并给出提示
function GomokuCtrl._OnMsgPlayerStatusPush(push)
    -- 1. 更新目标座位的在线状态标记
    local pid = push.playerId or 0
    for i = 1, #GomokuModel.seats do
        if GomokuModel.seats[i].playerId == pid then
            GomokuModel.seats[i].online = push.online == true
        end
    end
    EventBus.Emit(EventConst.RoomUpdatedEvent)

    -- 2. 弹出对手重连或离线保留对局提示
    if push.online then
        ToastManager.Show("对手已重连回到棋局", "info")
    else
        ToastManager.Show("对手暂时离线（对局保留，等待重连）", "info")
    end
end

--- 处理终局结算推送：写入结算明细并弹出结算面板
function GomokuCtrl._OnMsgGameOverPush(push)
    -- 1. 标记房间已终局并关闭待处理求和弹窗
    local g = ConfigManager.Global()
    GomokuModel.finished = true
    GomokuModel.pendingDrawOfferBy = 0
    GomokuModel.incomingDrawFrom = nil
    UIManager.HideWindow(UIWindowConst.DrawOfferModalUI)

    -- 2. 解析双方豆子与积分结算明细
    local details = {}
    local rawDetails = push.details or {}
    for i = 1, #rawDetails do
        local d = rawDetails[i]
        details[#details + 1] = {
            playerId = d.playerId or 0,
            nickname = d.nickname or "",
            color = d.color or 0,
            beansDelta = d.beansDelta or 0,
            newBeans = d.newBeans or 0,
            scoreDelta = d.scoreDelta or 0,
            newScore = d.newScore or (g and g.initScore or 1000),
        }
    end
    GomokuModel.gameOver = {
        roomId = push.roomId or 0,
        winnerColor = push.winnerColor or 0,
        winnerPlayerId = push.winnerPlayerId or 0,
        reason = push.reason or 0,
        details = details,
    }

    -- 3. 刷新房间状态并弹出终局结算弹窗
    EventBus.Emit(EventConst.RoomUpdatedEvent)
    UIManager.ShowModal(UIWindowConst.GameOverModalUI)
end

return GomokuCtrl
