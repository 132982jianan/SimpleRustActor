--[[
 功能：登录与会话模块上行协议接口封装，集中管理账号登录、区服列表查询与选服进游戏请求。
--]]
local NetClient = require("Net.NetClient")
local ProtoDefs = require("Proto.ProtoDefs")

local M = ProtoDefs.MsgId
local LoginApi = {}

--- 发送账号调试登录请求
function LoginApi.AccountLogin(loginName, token)
    return NetClient.Send(M.MsgAccountLoginReq, {
        loginType = ProtoDefs.LoginType.LoginDebug,
        loginName = loginName,
        token = token or "",
    })
end

--- 发送获取区服列表请求
function LoginApi.GetSectorList()
    return NetClient.Send(M.MsgSectorListReq, {})
end

--- 发送选服进入游戏请求
function LoginApi.PlayerLogin(sectorId)
    return NetClient.Send(M.MsgPlayerLoginReq, {
        sectorId = sectorId,
    })
end

return LoginApi
