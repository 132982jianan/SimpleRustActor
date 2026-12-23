using System.Collections.Generic;
using SimpleRustActor.AOT.Constant;
using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Proto;
using UnityEngine;
using UnityEngine.UI;

namespace SimpleRustActor.HotUpdate.Modules.Rank
{
    /*
     功能：全服双维度排行榜弹窗纯 C# 视图，动态读取 Luban TbRankConfig 渲染页签与榜单说明。
     */
    public sealed class RankModalUI : BaseUI
    {
        private struct TabItem
        {
            public int RankId;
            public Image Bg;
            public Text Label;
        }

        private Button _backdropBtn;
        private Button _closeBtn;
        private Transform _tabBar;
        private GameObject _tabTemplate;
        private Text _selfText;
        private Text _valueColText;
        private Transform _rankContent;
        private GameObject _rowTemplate;
        private Text _emptyText;

        private readonly List<TabItem> _tabs = new List<TabItem>();

        /// <summary>初始化排行榜弹窗组件引用、构建榜单页签并注册交互与事件监听</summary>
        public override void OnInit()
        {
            // 1. 获取弹窗遮罩、页签栏、表头、列表容器与模板节点引用
            _backdropBtn = GetButton(UIRefKeyConst.RankModal.BackdropBtn);
            _closeBtn = GetButton(UIRefKeyConst.RankModal.CloseBtn);
            _tabBar = GetTransform(UIRefKeyConst.RankModal.TabBar);
            _tabTemplate = GetGameObject(UIRefKeyConst.RankModal.TabTemplate);
            _selfText = GetText(UIRefKeyConst.RankModal.SelfText);
            _valueColText = GetText(UIRefKeyConst.RankModal.ValueColText);
            _rankContent = GetTransform(UIRefKeyConst.RankModal.RankContent);
            _rowTemplate = GetGameObject(UIRefKeyConst.RankModal.RowTemplate);
            _emptyText = GetText(UIRefKeyConst.RankModal.EmptyText);

            // 2. 隐藏页签与列表行模板并按配置动态生成榜单页签
            if (_tabTemplate != null) _tabTemplate.SetActive(false);
            if (_rowTemplate != null) _rowTemplate.SetActive(false);

            BuildTabs();

            // 3. 绑定关闭点击与排行榜数据更新事件
            AddClickListener(_backdropBtn, OnCloseClick);
            AddClickListener(_closeBtn, OnCloseClick);
            AddEventListener(EventConst.RankUpdatedEvent, RefreshRank);
        }

        /// <summary>弹窗显示时立即按当前缓存刷新榜单 UI</summary>
        public override void OnShow(object args = null)
        {
            // 1. 刷新页签选中态、个人排名与榜单行列表
            RefreshRank();
        }

        /// <summary>响应遮罩或关闭按钮点击，隐藏排行榜弹窗</summary>
        private void OnCloseClick()
        {
            // 1. 通知 UIManager 关闭排行榜窗口
            UIManager.HideWindow(UIWindowConst.RankModalUI);
        }

        /// <summary>根据 Luban 排行榜配置表动态实例化榜单切换页签</summary>
        private void BuildTabs()
        {
            // 1. 校验页签容器与模板并清理历史动态节点
            if (_tabBar == null || _tabTemplate == null) return;
            ClearDynamicChildren(_tabBar, _tabTemplate.name);
            _tabs.Clear();

            // 2. 遍历所有榜单配置创建页签按钮并绑定切换查询事件
            var configs = ConfigManager.GetRankList();
            for (int i = 0; i < configs.Count; i++)
            {
                var rc = configs[i];
                GameObject tabGo = Object.Instantiate(_tabTemplate, _tabBar);
                tabGo.name = $"RankTab_{rc.RankId}";
                tabGo.SetActive(true);

                var r = GetItemCollector(tabGo);
                Button btn = r?.Get<Button>(UIRefKeyConst.RankModal.TabBtn);
                Image bg = r?.Get<Image>(UIRefKeyConst.RankModal.TabBg);
                Text txt = r?.Get<Text>(UIRefKeyConst.RankModal.TabText);

                if (txt != null) txt.text = rc.Name;
                int capturedId = rc.RankId;
                if (btn != null)
                {
                    btn.onClick.AddListener(() => RankCtrl.Open((RankType)capturedId));
                }

                _tabs.Add(new TabItem { RankId = capturedId, Bg = bg, Label = txt });
            }
        }

        /// <summary>刷新页签高亮、个人排名摘要、列标题以及榜单排行行列表</summary>
        private void RefreshRank()
        {
            // 1. 计算当前激活榜单类型并更新各页签的高亮背景与文字颜色
            RankType curType = RankModel.CurrentRankType == RankType.RankUnknown ? RankType.RankScore : RankModel.CurrentRankType;
            Color activeBg = UIThemeConst.Hex(UIThemeConst.AccentAmberHex);
            Color idleBg = new Color(1f, 1f, 1f, 0.10f);
            Color activeFg = UIThemeConst.Hex(UIThemeConst.TextDarkHex);
            Color idleFg = UIThemeConst.Hex(UIThemeConst.TextPrimaryHex);

            for (int i = 0; i < _tabs.Count; i++)
            {
                bool active = _tabs[i].RankId == (int)curType;
                if (_tabs[i].Bg != null) _tabs[i].Bg.color = active ? activeBg : idleBg;
                if (_tabs[i].Label != null) _tabs[i].Label.color = active ? activeFg : idleFg;
            }

            // 2. 渲染个人排名、当前数值、榜单说明及数值列表头文案
            var cfg = ConfigManager.GetRank((int)curType);
            if (_selfText != null)
            {
                string rankStr = RankModel.MyRank > 0 ? $"第 {RankModel.MyRank} 名" : "暂未上榜";
                string descSuffix = cfg != null && !string.IsNullOrEmpty(cfg.Desc) ? $" · {cfg.Desc}" : string.Empty;
                _selfText.text =
                    $"我的排名：<color={UIThemeConst.AccentAmberLightHex}>{rankStr}</color> · 当前数值：<color={UIThemeConst.AccentEmeraldHex}>{RankModel.MyScore}</color>{descSuffix}";
            }
            if (_valueColText != null)
            {
                _valueColText.text = curType == RankType.RankBeans ? "欢乐豆" : "竞技积分";
            }

            // 3. 重建排行榜列表行并控制空榜单占位提示的显隐
            if (_rankContent == null || _rowTemplate == null) return;
            ClearDynamicChildren(_rankContent, _rowTemplate.name);

            var entries = RankModel.Entries;
            if (_emptyText != null) _emptyText.gameObject.SetActive(entries.Count == 0);

            for (int i = 0; i < entries.Count; i++)
            {
                RankEntryViewData e = entries[i];
                GameObject rowGo = Object.Instantiate(_rowTemplate, _rankContent);
                rowGo.name = $"RankRow_{i + 1}";
                rowGo.SetActive(true);

                var r = GetItemCollector(rowGo);
                if (r == null) continue;
                Text rankTxt = r.Get<Text>(UIRefKeyConst.RankModal.RowRankText);
                Text nameTxt = r.Get<Text>(UIRefKeyConst.RankModal.RowNameText);
                Text scoreTxt = r.Get<Text>(UIRefKeyConst.RankModal.RowScoreText);

                if (rankTxt != null) rankTxt.text = $"#{e.Rank}";
                if (nameTxt != null) nameTxt.text = e.Nickname;
                if (scoreTxt != null) scoreTxt.text = e.Score.ToString();
            }
        }
    }
}
