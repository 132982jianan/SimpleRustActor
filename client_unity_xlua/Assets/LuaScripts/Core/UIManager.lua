--[[
 功能：UI 窗口管理器，负责注册界面类、通过 ResourceLoader 实例化 Resources/*.prefab、
      动态维护 Canvas sortingOrder 层级栈与统一生命周期驱动。
--]]
local UIOrderConst = require("Constant.UIOrderConst")

local UIManager = {}

local _uiRoot = nil
local _seqIndex = UIOrderConst.MainBase
local _modalSeqIndex = UIOrderConst.ModalBase
local _windows = {}
local _windowClassRegistry = {}

-- ==================== 生命周期与注册函数 ====================

--- 初始化 UI 根节点与层级计数器
function UIManager.Init(uiRoot)
    -- 1. 绑定挂载父节点并复位层级基数与活动窗口表
    _uiRoot = uiRoot
    _seqIndex = UIOrderConst.MainBase
    _modalSeqIndex = UIOrderConst.ModalBase
    _windows = {}
end

--- 每帧驱动所有实现 OnUpdate 的活动窗口（如棋谱自动播放）
function UIManager.Tick(dt)
    -- 1. 遍历活动窗口表并派发 OnUpdate 帧回调
    for _, win in pairs(_windows) do
        if win.OnUpdate then
            win:OnUpdate(dt)
        end
    end
end

--- 注册窗口名称与对应 Lua UI 类
function UIManager.Register(name, uiClass)
    -- 1. 写入窗口名称到 UI 类构造器的映射表
    _windowClassRegistry[name] = uiClass
end

-- ==================== 窗口调度方法 ====================

--- 分配下一个可用 Canvas sortingOrder
function UIManager._NextOrder(explicitOrder, isModal)
    -- 1. 优先使用外部显式指定的渲染层级
    if explicitOrder and explicitOrder > 0 then
        return explicitOrder
    end

    -- 2. 弹窗使用独立模态层级序列递增分配
    if isModal then
        _modalSeqIndex = _modalSeqIndex + 1
        return _modalSeqIndex
    end

    -- 3. 普通主界面使用主层级序列递增分配
    _seqIndex = _seqIndex + 1
    return _seqIndex
end

--- 打开或置顶指定名称的窗口（自动加载对应 Resources/<name>.prefab）
function UIManager.ShowWindow(name, args, explicitOrder, isModal)
    -- 1. 若窗口已打开则直接置顶并触发 OnShow 刷新
    local existing = _windows[name]
    if existing and existing.gameObject then
        existing:SetSortingOrder(UIManager._NextOrder(explicitOrder, isModal))
        if existing.OnShow then
            existing:OnShow(args)
        end
        return existing
    end

    -- 2. 校验注册表并从 Resources 实例化 Prefab
    local uiClass = _windowClassRegistry[name]
    if not uiClass then
        CS.UnityEngine.Debug.LogError("[UIManager] 未注册的窗口类: " .. tostring(name))
        return nil
    end

    local go = CS.SimpleRustActor.ResourceLoader.Instance:LoadAndInstantiate(name)
    if not go then
        return nil
    end
    if _uiRoot then
        go.transform:SetParent(_uiRoot.transform, false)
    end

    -- 3. 构造 Lua UI 实例、设置层级并依次回调 OnInit / OnShow
    local instance = uiClass.New(name, go)
    _windows[name] = instance
    instance:SetSortingOrder(UIManager._NextOrder(explicitOrder, isModal))

    if instance.OnInit then
        instance:OnInit()
    end
    if instance.OnShow then
        instance:OnShow(args)
    end
    return instance
end

--- 以弹窗层级打开指定模态窗口
function UIManager.ShowModal(name, args, explicitOrder)
    -- 1. 以模态标记调用 ShowWindow 打开或置顶窗口
    return UIManager.ShowWindow(name, args, explicitOrder, true)
end

--- 查询当前已打开的窗口实例
function UIManager.GetWindow(name)
    -- 1. 按窗口名返回活动窗口表中的实例引用
    return _windows[name]
end

--- 关闭并销毁指定名称的窗口
function UIManager.HideWindow(name)
    -- 1. 从活动窗口表中摘除实例
    local instance = _windows[name]
    if not instance then return end
    _windows[name] = nil

    -- 2. 触发 Lua 清理回调并销毁 Unity GameObject
    if instance.OnDestroy then
        instance:OnDestroy()
    end
    if instance.gameObject then
        CS.UnityEngine.Object.Destroy(instance.gameObject)
        instance.gameObject = nil
    end
end

--- 关闭并销毁当前所有已打开窗口，复位层级计数
function UIManager.HideAllWindow()
    -- 1. 收集所有活动窗口名称并逐一关闭
    local keys = {}
    for k, _ in pairs(_windows) do
        keys[#keys + 1] = k
    end
    for i = 1, #keys do
        UIManager.HideWindow(keys[i])
    end

    -- 2. 复位主界面与弹窗层级序列号
    _seqIndex = UIOrderConst.MainBase
    _modalSeqIndex = UIOrderConst.ModalBase
end

return UIManager
