--[[
 功能：全局防穿透网络等待遮罩管理器，用于登录握手期间阻塞重复点击并展示进度文案。
--]]
local UIOrderConst = require("Constant.UIOrderConst")
local UIWindowConst = require("Constant.UIWindowConst")

local WaitingManager = {}

local _uiRoot = nil
local _go = nil
local _text = nil

--- 初始化遮罩挂载父节点
function WaitingManager.Init(uiRoot)
    -- 1. 记录全局 UI 根节点供懒加载挂载
    _uiRoot = uiRoot
end

--- 显示等待遮罩并更新提示文案（首次调用时懒实例化 WaitingUI.prefab）
function WaitingManager.Show(tip)
    -- 1. 懒加载并挂载 WaitingUI 预制体
    if not _go then
        _go = CS.SimpleRustActor.ResourceLoader.Instance:LoadAndInstantiate(UIWindowConst.WaitingUI)
        if not _go then return end
        if _uiRoot then
            _go.transform:SetParent(_uiRoot.transform, false)
        end
        local canvas = _go:GetComponent(typeof(CS.UnityEngine.Canvas))
        if canvas then
            canvas.sortingOrder = UIOrderConst.Waiting
        end
        local refs = _go:GetComponent(typeof(CS.SimpleRustActor.UIReferenceCollector))
        if refs then
            _text = refs:Get("TipText")
        end
    end

    -- 2. 激活遮罩并更新文案
    _go:SetActive(true)
    if _text then
        _text.text = tip or "请稍候..."
    end
end

--- 隐藏等待遮罩
function WaitingManager.Hide()
    -- 1. 遮罩节点已实例化时将其设为非激活
    if _go then
        _go:SetActive(false)
    end
end

--- 退出停机时销毁遮罩对象
function WaitingManager.Destroy()
    -- 1. 销毁遮罩 GameObject 并置空缓存引用
    if _go then
        CS.UnityEngine.Object.Destroy(_go)
        _go = nil
        _text = nil
    end
end

return WaitingManager
