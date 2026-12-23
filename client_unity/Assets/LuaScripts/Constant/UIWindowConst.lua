--[[
 功能：UI 窗口与 Resources Prefab 名称常量总表，统一管理全部主界面、弹窗与全局组件名，防止字符串硬编码。
--]]
local UIWindowConst = {
    -- 主界面
    LoginUI = "LoginUI",
    LobbyUI = "LobbyUI",
    GomokuRoomUI = "GomokuRoomUI",

    -- 业务弹窗
    DrawOfferModalUI = "DrawOfferModalUI",
    GameOverModalUI = "GameOverModalUI",
    ShopModalUI = "ShopModalUI",
    RankModalUI = "RankModalUI",
    ReplayModalUI = "ReplayModalUI",

    -- 全局组件
    ToastUI = "ToastUI",
    WaitingUI = "WaitingUI",
}

return UIWindowConst
