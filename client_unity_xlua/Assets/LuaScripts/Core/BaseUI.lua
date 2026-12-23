--[[
 功能：Lua UI 视图基类，通过 Prefab 根节点 UIReferenceCollector 按语义 Key 获取控件引用，
      统一管理按钮/输入框监听、EventBus 订阅与销毁解绑，防止 xLua 委托泄漏。
--]]
local Class = require("Core.Class")
local EventBus = require("Core.EventBus")

local CollectorType = typeof(CS.SimpleRustActor.UIReferenceCollector)
local BaseUI = Class("BaseUI")

--- 构造函数：绑定窗口名、Prefab 实例根节点及 UIReferenceCollector 组件
function BaseUI:Ctor(name, gameObject)
    -- 1. 保存宿主对象与引用收集器
    self.name = name
    self.gameObject = gameObject
    self.transform = gameObject.transform
    self.refs = gameObject:GetComponent(CollectorType)

    -- 2. 初始化受管 UI 控件事件表，供销毁时自动解绑
    self._boundButtons = {}
    self._boundInputs = {}
end

--- 设置当前窗口根节点 Canvas 的渲染层级
function BaseUI:SetSortingOrder(order)
    -- 1. 校验窗口存活并更新 Canvas sortingOrder
    if not self.gameObject then return end
    local canvas = self.gameObject:GetComponent(typeof(CS.UnityEngine.Canvas))
    if canvas then
        canvas.sortingOrder = order
    end
end

--- 按语义 Key 获取绑定的 UnityEngine.Object 引用
function BaseUI:Ref(key)
    -- 1. 校验收集器存在
    if not self.refs then
        CS.UnityEngine.Debug.LogWarning(string.format("[%s] 缺少 UIReferenceCollector 组件", tostring(self.name)))
        return nil
    end

    -- 2. 按 Key 提取目标引用
    local obj = self.refs:Get(key)
    if not obj then
        CS.UnityEngine.Debug.LogWarning(string.format("[%s] 未在 UIReferenceCollector 中找到 Key: %s", tostring(self.name), tostring(key)))
    end
    return obj
end

--- 按语义 Key 获取关联的 GameObject
function BaseUI:GetGameObject(key)
    -- 1. 校验收集器后按 Key 查询 GameObject
    if not self.refs then return nil end
    return self.refs:GetGameObject(key)
end

--- 按语义 Key 获取关联的 Transform
function BaseUI:GetTransform(key)
    -- 1. 校验收集器后按 Key 查询 Transform
    if not self.refs then return nil end
    return self.refs:GetTransform(key)
end

--- 按语义 Key 与组件类型获取指定 UGUI/Unity 组件
function BaseUI:GetComp(key, compType)
    -- 1. 校验收集器并提取目标类型组件
    if not self.refs then return nil end
    local comp = self.refs:GetComponentByKey(key, compType)

    -- 2. 未命中时打印告警便于定位配置缺失
    if not comp then
        CS.UnityEngine.Debug.LogWarning(string.format("[%s] 未找到组件 Key=%s", tostring(self.name), tostring(key)))
    end
    return comp
end

--- 按语义 Key 获取 Text 组件
function BaseUI:GetText(key)
    -- 1. 委托 GetComp 提取 UGUI Text 组件
    return self:GetComp(key, typeof(CS.UnityEngine.UI.Text))
end

--- 按语义 Key 获取 Button 组件
function BaseUI:GetButton(key)
    -- 1. 委托 GetComp 提取 UGUI Button 组件
    return self:GetComp(key, typeof(CS.UnityEngine.UI.Button))
end

--- 按语义 Key 获取 InputField 组件
function BaseUI:GetInput(key)
    -- 1. 委托 GetComp 提取 UGUI InputField 组件
    return self:GetComp(key, typeof(CS.UnityEngine.UI.InputField))
end

--- 按语义 Key 获取 Image 组件
function BaseUI:GetImage(key)
    -- 1. 委托 GetComp 提取 UGUI Image 组件
    return self:GetComp(key, typeof(CS.UnityEngine.UI.Image))
end

--- 按语义 Key 获取 RawImage 组件
function BaseUI:GetRawImage(key)
    -- 1. 委托 GetComp 提取 UGUI RawImage 组件
    return self:GetComp(key, typeof(CS.UnityEngine.UI.RawImage))
end

--- 按语义 Key 获取 ScrollRect 组件
function BaseUI:GetScrollRect(key)
    -- 1. 委托 GetComp 提取 UGUI ScrollRect 组件
    return self:GetComp(key, typeof(CS.UnityEngine.UI.ScrollRect))
end

--- 提取克隆列表项节点上的 UIReferenceCollector 组件
function BaseUI.GetItemCollector(itemGo)
    -- 1. 校验节点非空后获取挂载的引用收集器
    if not itemGo then return nil end
    return itemGo:GetComponent(CollectorType)
end

--- 绑定按钮点击成员方法并纳入生命周期自动解绑清单
function BaseUI:AddClickListener(btn, method)
    -- 1. 校验按钮与成员方法并绑定 self 上下文
    if not btn or not method then return end
    btn.onClick:AddListener(function()
        method(self)
    end)
    self._boundButtons[#self._boundButtons + 1] = btn
end

--- 绑定输入框结束编辑成员方法并纳入生命周期自动解绑清单
function BaseUI:AddInputEndEditListener(input, method)
    -- 1. 校验输入框与成员方法并绑定 self 上下文
    if not input or not method then return end
    input.onEndEdit:AddListener(function(text)
        method(self, text)
    end)
    self._boundInputs[#self._boundInputs + 1] = input
end

--- 注册归属于当前 UI 实例的内部领域事件监听（销毁时自动批量解绑）
function BaseUI:AddEventListener(eventName, method)
    -- 1. 校验事件名与成员方法并自动绑定 self 上下文
    if not eventName or not method then return end
    EventBus.On(eventName, function(...)
        method(self, ...)
    end, self)
end

--- 清理列表容器下除隐藏模板节点外的全部动态克隆子节点（并提前解绑按钮事件）
function BaseUI:ClearDynamicChildren(parentTf, keepName)
    -- 1. 逆序遍历子节点，跳过保留的模板节点
    if not parentTf then return end
    local count = parentTf.childCount
    for i = count - 1, 0, -1 do
        local child = parentTf:GetChild(i)
        if child.name ~= keepName then
            -- 2. 先解除子节点下全部按钮监听，再销毁 GameObject
            local btns = child.gameObject:GetComponentsInChildren(typeof(CS.UnityEngine.UI.Button), true)
            for j = 0, btns.Length - 1 do
                btns[j].onClick:RemoveAllListeners()
            end
            CS.UnityEngine.Object.Destroy(child.gameObject)
        end
    end
end

--- 窗口销毁钩子：统一清理 EventBus 订阅与 UGUI 按钮/输入框委托
function BaseUI:OnDestroy()
    -- 1. 批量注销归属当前界面的全部事件监听
    EventBus.OffOwner(self)

    -- 2. 移除全部受管按钮点击委托
    for i = 1, #self._boundButtons do
        local btn = self._boundButtons[i]
        if btn and not btn:Equals(nil) then
            btn.onClick:RemoveAllListeners()
        end
    end
    self._boundButtons = {}

    -- 3. 移除全部受管输入框委托
    for i = 1, #self._boundInputs do
        local inp = self._boundInputs[i]
        if inp and not inp:Equals(nil) then
            inp.onEndEdit:RemoveAllListeners()
        end
    end
    self._boundInputs = {}
end

return BaseUI
