--[[
 功能：轻量级观察者事件总线，负责各业务模块与 UI 视图之间的解耦通信，支持按 owner 一键解绑防泄漏。
--]]
local EventBus = {}
local _listeners = {}

--- 注册事件监听，返回句柄用于精确解绑
function EventBus.On(eventName, fn, owner)
    -- 1. 懒初始化事件槽位
    local list = _listeners[eventName]
    if not list then
        list = {}
        _listeners[eventName] = list
    end

    -- 2. 追加监听条目并返回句柄
    local entry = { fn = fn, owner = owner }
    list[#list + 1] = entry
    return entry
end

--- 按条目句柄取消单个监听
function EventBus.Off(eventName, entry)
    -- 1. 查找事件列表并逆序移除匹配项
    local list = _listeners[eventName]
    if not list then return end
    for i = #list, 1, -1 do
        if list[i] == entry then
            table.remove(list, i)
            break
        end
    end
end

--- 按宿主对象批量清理其注册的全部事件监听（通常在 UI 销毁时调用）
function EventBus.OffOwner(owner)
    -- 1. 遍历所有事件槽位并移除该宿主名下的监听
    if not owner then return end
    for _, list in pairs(_listeners) do
        for i = #list, 1, -1 do
            if list[i].owner == owner then
                table.remove(list, i)
            end
        end
    end
end

--- 派发事件给所有订阅者（快照遍历 + xpcall 隔离单回调异常）
function EventBus.Emit(eventName, ...)
    -- 1. 拷贝监听快照，防止回调中增删监听影响迭代
    local list = _listeners[eventName]
    if not list or #list == 0 then return end
    local snapshot = {}
    for i = 1, #list do
        snapshot[i] = list[i]
    end

    -- 2. 依次安全触发全部订阅回调
    for i = 1, #snapshot do
        local entry = snapshot[i]
        local ok, err = xpcall(entry.fn, debug.traceback, ...)
        if not ok then
            CS.UnityEngine.Debug.LogError("[EventBus] 事件处理异常 (" .. tostring(eventName) .. "): " .. tostring(err))
        end
    end
end

--- 清空全局全部事件监听
function EventBus.ClearAll()
    -- 1. 重置全局监听映射表
    _listeners = {}
end

return EventBus
