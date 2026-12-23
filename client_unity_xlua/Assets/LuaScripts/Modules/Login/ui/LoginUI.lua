--[[
 功能：登录界面视图（隶属 Modules/Login/ui），采用纯面向对象写法，生命周期前置、内部方法均以 _ 开头。
--]]
local Class = require("Core.Class")
local BaseUI = require("Core.BaseUI")
local EventConst = require("Constant.EventConst")
local ConfigManager = require("Config.ConfigManager")
local LoginModel = require("Modules.Login.model.LoginModel")
local LoginCtrl = require("Modules.Login.ctrl.LoginCtrl")

local LoginUI = Class("LoginUI", BaseUI)

-- ==================== 生命周期函数 ====================

--- 初始化登录界面控件、默认账号与事件监听
function LoginUI:OnInit()
    -- 1. 从 UIReferenceCollector 绑定全部控件引用
    self._subTitle = self:GetText("SubTitleText")
    self._accountInput = self:GetInput("AccountInput")
    self._portalInput = self:GetInput("PortalInput")
    self._loginBtn = self:GetButton("LoginBtn")
    self._loginBtnText = self:GetText("LoginBtnText")

    -- 2. 按 Luban 全局配置与持久化缓存初始化文案和输入框默认值
    local g = ConfigManager.Global()
    local bSize = g and g.boardSize or 15
    if self._subTitle then
        self._subTitle.text = string.format("RSA/AES 加密长连接 · %d×%d 无禁手 · 跨服无感重连", bSize, bSize)
    end
    self:_InitDefaultInputs()

    -- 3. 绑定按钮点击成员方法（_OnXxxClick）
    self:AddClickListener(self._loginBtn, self._OnLoginClick)

    -- 4. 注册内部领域事件成员方法（_OnEventXxx）
    self:AddEventListener(EventConst.LoginStateChangedEvent, self._OnEventLoginStateChanged)
end

--- 界面显示时同步按钮交互态
function LoginUI:OnShow()
    -- 1. 按当前加载状态刷新登录按钮
    self:_RefreshState()
end

-- ==================== 内部事件与交互回调 ====================

--- 响应登录状态变更事件
function LoginUI:_OnEventLoginStateChanged()
    -- 1. 刷新登录按钮可用态与提示文案
    self:_RefreshState()
end

--- 响应进入棋亭按钮点击：提交登录请求
function LoginUI:_OnLoginClick()
    -- 1. 加载中禁止重复提交
    if LoginModel.loading then return end

    -- 2. 收集表单输入并委托 LoginCtrl 发起登录
    local name = self._accountInput and self._accountInput.text or ""
    local portal = self._portalInput and self._portalInput.text or ""
    LoginCtrl.Login(name, portal)
end

-- ==================== 内部视图渲染方法 ====================

--- 填充账号名与 Portal 地址输入框初始值
function LoginUI:_InitDefaultInputs()
    -- 1. 优先回填上次登录账号，首次进入生成随机调试账号
    if self._accountInput then
        local saved = LoginModel.loginName
        if not saved or saved == "" then
            math.randomseed(os.time())
            saved = "棋客_" .. tostring(math.random(1000, 9999))
        end
        self._accountInput.text = saved
    end

    -- 2. 回填上次 Portal 地址，缺省使用本机默认入口
    if self._portalInput then
        self._portalInput.text = (LoginModel.portalUrl and LoginModel.portalUrl ~= "")
            and LoginModel.portalUrl
            or "http://127.0.0.1:20000"
    end
end

--- 刷新登录按钮可用态与文案
function LoginUI:_RefreshState()
    -- 1. 读取 Luban 默认区服名并切换加载态文案
    local g = ConfigManager.Global()
    local sectorName = g and g.defaultSectorName or "1服"
    if self._loginBtn then
        self._loginBtn.interactable = not LoginModel.loading
    end
    if self._loginBtnText then
        if LoginModel.loading then
            self._loginBtnText.text = "正在握手并进入 " .. sectorName .. "..."
        else
            self._loginBtnText.text = "进入 " .. sectorName .. " 棋亭"
        end
    end
end

return LoginUI
