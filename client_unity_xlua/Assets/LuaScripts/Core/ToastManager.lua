--[[
 功能：全局顶部提示条管理器，支持 info / ok / error 三色样式展示与定时自动销毁。
--]]
local UIOrderConst = require("Constant.UIOrderConst")
local UIWindowConst = require("Constant.UIWindowConst")
local ToastKindConst = require("Constant.ToastKindConst")

local ToastManager = {}

local _uiRoot = nil
local _activeToast = nil
local _topOrder = UIOrderConst.Toast

local KIND_COLORS = {
    info = CS.UnityEngine.Color(0.12, 0.16, 0.23, 0.96),
    ok = CS.UnityEngine.Color(0.06, 0.36, 0.25, 0.96),
    error = CS.UnityEngine.Color(0.55, 0.11, 0.13, 0.96),
}

local BORDER_COLORS = {
    info = CS.UnityEngine.Color(0.96, 0.62, 0.04, 0.85),
    ok = CS.UnityEngine.Color(0.20, 0.83, 0.60, 0.95),
    error = CS.UnityEngine.Color(0.94, 0.27, 0.27, 0.95),
}

--- 初始化挂载父节点并复位排序层级
function ToastManager.Init(uiRoot)
    -- 1. 绑定 UI 根节点并复位活动提示条与层级计数
    _uiRoot = uiRoot
    _activeToast = nil
    _topOrder = UIOrderConst.Toast
end

--- 展示一条顶部提示消息，新消息自动替换旧消息并重置倒计时
function ToastManager.Show(message, kind, duration)
    -- 1. 校验文案非空并清理旧提示条
    if not message or message == "" then return end
    kind = kind or ToastKindConst.Info
    duration = duration or 3.6
    ToastManager.Clear()

    -- 2. 实例化 ToastUI.prefab 并设置顶层排序层级
    local go = CS.SimpleRustActor.ResourceLoader.Instance:LoadAndInstantiate(UIWindowConst.ToastUI)
    if not go then return end
    if _uiRoot then
        go.transform:SetParent(_uiRoot.transform, false)
    end

    _topOrder = _topOrder + 1
    local canvas = go:GetComponent(typeof(CS.UnityEngine.Canvas))
    if canvas then
        canvas.sortingOrder = _topOrder
    end

    -- 3. 通过 UIReferenceCollector 设置底色、强调色与正文文案
    local refs = go:GetComponent(typeof(CS.SimpleRustActor.UIReferenceCollector))
    if refs then
        local bg = refs:Get("CardBg")
        local accent = refs:Get("AccentImg")
        local label = refs:Get("MessageText")
        if bg then bg.color = KIND_COLORS[kind] or KIND_COLORS.info end
        if accent then accent.color = BORDER_COLORS[kind] or BORDER_COLORS.info end
        if label then label.text = tostring(message) end
    end

    _activeToast = { go = go, remain = duration }
end

--- 立即销毁当前活动提示条
function ToastManager.Clear()
    -- 1. 销毁活动提示条 GameObject 并清空引用
    if _activeToast and _activeToast.go then
        CS.UnityEngine.Object.Destroy(_activeToast.go)
    end
    _activeToast = nil
end

--- 每帧递减停留时间，到期自动清理
function ToastManager.Tick(dt)
    -- 1. 无活动提示条时直接跳过
    if not _activeToast then return end

    -- 2. 扣减剩余展示时间并在归零后自动销毁
    _activeToast.remain = _activeToast.remain - dt
    if _activeToast.remain <= 0 then
        ToastManager.Clear()
    end
end

return ToastManager
