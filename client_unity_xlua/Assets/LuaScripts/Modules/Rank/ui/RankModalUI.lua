--[[
 功能：全服双维度排行榜弹窗视图（隶属 Modules/Rank/ui），生命周期前置、内部方法均以 _ 开头。
--]]
local Class = require("Core.Class")
local BaseUI = require("Core.BaseUI")
local EventConst = require("Constant.EventConst")
local UIWindowConst = require("Constant.UIWindowConst")
local UIManager = require("Core.UIManager")
local ConfigManager = require("Config.ConfigManager")
local RankModel = require("Modules.Rank.model.RankModel")
local RankCtrl = require("Modules.Rank.ctrl.RankCtrl")

local Color = CS.UnityEngine.Color
local RankModalUI = Class("RankModalUI", BaseUI)

-- ==================== 生命周期函数 ====================

--- 初始化排行榜弹窗控件、动态页签与事件监听
function RankModalUI:OnInit()
    -- 1. 绑定控件引用并隐藏模板节点
    self._backdropBtn = self:GetButton("BackdropBtn")
    self._closeBtn = self:GetButton("CloseBtn")
    self._tabBar = self:GetTransform("TabBar")
    self._tabTemplate = self:GetGameObject("TabTemplate")
    self._selfText = self:GetText("SelfText")
    self._valueColText = self:GetText("ValueColText")
    self._rankContent = self:GetTransform("RankContent")
    self._rowTemplate = self:GetGameObject("RowTemplate")
    self._emptyText = self:GetText("EmptyText")

    if self._tabTemplate then self._tabTemplate:SetActive(false) end
    if self._rowTemplate then self._rowTemplate:SetActive(false) end

    -- 2. 按 Luban TbRankConfig 构建排行榜切换页签
    self._tabs = {}
    self:_BuildTabs()

    -- 3. 绑定关闭成员方法与榜单刷新事件
    self:AddClickListener(self._backdropBtn, self._OnCloseClick)
    self:AddClickListener(self._closeBtn, self._OnCloseClick)
    self:AddEventListener(EventConst.RankUpdatedEvent, self._OnEventRankUpdated)
end

--- 界面显示时按当前榜单模型刷新页签与排名列表
function RankModalUI:OnShow()
    -- 1. 全量刷新当前排行榜视图
    self:_RefreshRank()
end

-- ==================== 内部事件与交互回调 ====================

--- 响应关闭按钮或遮罩点击
function RankModalUI:_OnCloseClick()
    -- 1. 关闭排行榜弹窗
    UIManager.HideWindow(UIWindowConst.RankModalUI)
end

--- 响应榜单数据更新事件
function RankModalUI:_OnEventRankUpdated()
    -- 1. 重绘页签高亮、个人摘要与榜单条目
    self:_RefreshRank()
end

--- 响应排行榜页签点击
function RankModalUI:_OnRankTabClick(rankId)
    -- 1. 切换目标榜型并重新拉取榜单数据
    RankCtrl.Open(rankId)
end

-- ==================== 内部视图渲染方法 ====================

--- 根据 Luban TbRankConfig 生成全部榜单切换按钮
function RankModalUI:_BuildTabs()
    -- 1. 清空旧页签并遍历配置表实例化页签按钮
    if not self._tabBar or not self._tabTemplate then return end
    self:ClearDynamicChildren(self._tabBar, "TabTemplate")
    self._tabs = {}

    local configs = ConfigManager.GetRankList()
    for i = 1, #configs do
        local rc = configs[i]
        local tabGo = CS.UnityEngine.Object.Instantiate(self._tabTemplate, self._tabBar)
        tabGo.name = "RankTab_" .. tostring(rc.rankId)
        tabGo:SetActive(true)

        local r = BaseUI.GetItemCollector(tabGo)
        local btn = r and r:Get("Btn")
        local bg = r and r:Get("Bg")
        local txt = r and r:Get("Text")
        if txt then txt.text = tostring(rc.name) end

        local rid = rc.rankId
        if btn then
            btn.onClick:AddListener(function()
                self:_OnRankTabClick(rid)
            end)
        end

        self._tabs[#self._tabs + 1] = {
            rankId = rid,
            img = bg,
            txt = txt,
        }
    end
end

--- 刷新当前选中页签高亮、自身排名摘要与榜单滚动列表
function RankModalUI:_RefreshRank()
    -- 1. 切换页签选中态配色
    local curType = RankModel.rankType or 1
    for i = 1, #self._tabs do
        local t = self._tabs[i]
        local active = (t.rankId == curType)
        if t.img then
            t.img.color = active and Color(0.96, 0.62, 0.04, 1) or Color(1, 1, 1, 0.1)
        end
        if t.txt then
            t.txt.color = active and Color(0.06, 0.09, 0.16, 1) or Color(0.95, 0.96, 0.98, 1)
        end
    end

    -- 2. 刷新个人排名、榜单说明与数值列表头
    local cfg = ConfigManager.GetRank(curType)
    if self._selfText then
        local rankStr = (RankModel.myRank and RankModel.myRank > 0)
            and ("第 " .. tostring(RankModel.myRank) .. " 名")
            or "暂未上榜"
        local descSuffix = (cfg and cfg.desc and cfg.desc ~= "") and (" · " .. cfg.desc) or ""
        self._selfText.text = string.format(
            "我的排名：<color=#FBBF24>%s</color> · 当前数值：<color=#34D399>%s</color>%s",
            rankStr, tostring(RankModel.myScore or 0), descSuffix
        )
    end
    if self._valueColText then
        self._valueColText.text = (curType == 2) and "欢乐豆" or "竞技积分"
    end

    -- 3. 重建前 N 名排行榜条目列表
    if not self._rankContent or not self._rowTemplate then return end
    self:ClearDynamicChildren(self._rankContent, "RowTemplate")

    local entries = RankModel.entries or {}
    if self._emptyText then
        self._emptyText.gameObject:SetActive(#entries == 0)
    end

    for i = 1, #entries do
        local e = entries[i]
        local rowGo = CS.UnityEngine.Object.Instantiate(self._rowTemplate, self._rankContent)
        rowGo.name = "RankRow_" .. tostring(i)
        rowGo:SetActive(true)
        local r = BaseUI.GetItemCollector(rowGo)
        if r then
            r:Get("RankText").text = "#" .. tostring(e.rank)
            r:Get("NameText").text = tostring(e.nickname)
            r:Get("ScoreText").text = tostring(e.score)
        end
    end
end

return RankModalUI
