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

        public override void OnInit()
        {
            _backdropBtn = GetButton(UIRefKeyConst.RankModal.BackdropBtn);
            _closeBtn = GetButton(UIRefKeyConst.RankModal.CloseBtn);
            _tabBar = GetTransform(UIRefKeyConst.RankModal.TabBar);
            _tabTemplate = GetGameObject(UIRefKeyConst.RankModal.TabTemplate);
            _selfText = GetText(UIRefKeyConst.RankModal.SelfText);
            _valueColText = GetText(UIRefKeyConst.RankModal.ValueColText);
            _rankContent = GetTransform(UIRefKeyConst.RankModal.RankContent);
            _rowTemplate = GetGameObject(UIRefKeyConst.RankModal.RowTemplate);
            _emptyText = GetText(UIRefKeyConst.RankModal.EmptyText);

            if (_tabTemplate != null) _tabTemplate.SetActive(false);
            if (_rowTemplate != null) _rowTemplate.SetActive(false);

            BuildTabs();

            AddClickListener(_backdropBtn, OnCloseClick);
            AddClickListener(_closeBtn, OnCloseClick);
            AddEventListener(EventConst.RankUpdatedEvent, RefreshRank);
        }

        public override void OnShow(object args = null)
        {
            RefreshRank();
        }

        private void OnCloseClick()
        {
            UIManager.HideWindow(UIWindowConst.RankModalUI);
        }

        private void BuildTabs()
        {
            if (_tabBar == null || _tabTemplate == null) return;
            ClearDynamicChildren(_tabBar, _tabTemplate.name);
            _tabs.Clear();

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

        private void RefreshRank()
        {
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
