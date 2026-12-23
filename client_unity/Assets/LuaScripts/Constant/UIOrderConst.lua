--[[
 功能：UI 渲染层级基数常量定义，隔离主界面、弹窗、Toast 提示与全局遮罩层级。
--]]
local UIOrderConst = {
    MainBase = 100,
    ModalBase = 1000,
    Toast = 10000,
    Waiting = 20000,
    WaitingBox = 30000,
}

return UIOrderConst
