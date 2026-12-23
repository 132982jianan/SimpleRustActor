--[[
 功能：登录与会话数据模型，保存当前主界面路由、登录加载态以及持久化的调试账号与 Portal 地址。
--]]
local ScreenConst = require("Constant.ScreenConst")
local Helper = CS.SimpleRustActor.UIRuntimeHelper

local LoginModel = {
    screen = ScreenConst.Login,
    loading = false,
    loginName = "",
    portalUrl = "http://127.0.0.1:20000",
}

--- 初始化登录状态并从 PlayerPrefs 读取上次保存的账号与 Portal 地址
function LoginModel.Init()
    -- 1. 复位页面路由与加载状态
    LoginModel.screen = ScreenConst.Login
    LoginModel.loading = false

    -- 2. 读取本地持久化的调试登录参数
    LoginModel.loginName = Helper.GetPref("SRA_LOGIN_NAME", "")
    LoginModel.portalUrl = Helper.GetPref("SRA_PORTAL_URL", "http://127.0.0.1:20000")
end

--- 持久化保存本次登录账号名与 Portal 地址
function LoginModel.SaveCredentials(name, portal)
    -- 1. 更新内存字段并写入 PlayerPrefs
    LoginModel.loginName = name
    LoginModel.portalUrl = portal
    Helper.SetPref("SRA_LOGIN_NAME", name)
    Helper.SetPref("SRA_PORTAL_URL", portal)
end

return LoginModel
