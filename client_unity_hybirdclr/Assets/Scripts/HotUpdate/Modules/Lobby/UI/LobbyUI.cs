using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Modules.Clock;
using SimpleRustActor.HotUpdate.Modules.Login;
using SimpleRustActor.HotUpdate.Modules.Player;
using SimpleRustActor.HotUpdate.Modules.Rank;
using SimpleRustActor.HotUpdate.Modules.Replay;
using SimpleRustActor.HotUpdate.Modules.Shop;
using SimpleRustActor.HotUpdate.Proto;
using UnityEngine;
using UnityEngine.UI;

namespace SimpleRustActor.HotUpdate.Modules.Lobby
{
    /*
     功能：清风棋亭游戏大厅纯 C# 视图，接入 Luban 配置动态渲染规则文案、玩家档案、逻辑时钟与快捷功能入口。
     */
    public sealed class LobbyUI : BaseUI
    {
        private Text _sectorText;
        private Text _clockText;
        private Text _nicknameText;
        private Text _beansText;
        private Text _scoreText;
        private Text _statsText;
        private Button _logoutBtn;

        private Text _heroDescText;
        private Button _startMatchBtn;
        private Text _startMatchBtnText;
        private GameObject _matchingBoxGo;
        private Text _queueText;
        private Button _cancelMatchBtn;

        private Button _shopCardBtn;
        private Text _shopCardSub;
        private Button _rankCardBtn;
        private Button _replayCardBtn;
        private Text _replayCardTitle;
        private Text _replayCardSub;

        public override void OnInit()
        {
            _sectorText = GetText(UIRefKeyConst.Lobby.SectorText);
            _clockText = GetText(UIRefKeyConst.Lobby.ClockText);
            _nicknameText = GetText(UIRefKeyConst.Lobby.NicknameText);
            _beansText = GetText(UIRefKeyConst.Lobby.BeansText);
            _scoreText = GetText(UIRefKeyConst.Lobby.ScoreText);
            _statsText = GetText(UIRefKeyConst.Lobby.StatsText);
            _logoutBtn = GetButton(UIRefKeyConst.Lobby.LogoutBtn);

            _heroDescText = GetText(UIRefKeyConst.Lobby.HeroDescText);
            _startMatchBtn = GetButton(UIRefKeyConst.Lobby.StartMatchBtn);
            _startMatchBtnText = GetText(UIRefKeyConst.Lobby.StartMatchBtnText);
            _matchingBoxGo = GetGameObject(UIRefKeyConst.Lobby.MatchingBox);
            _queueText = GetText(UIRefKeyConst.Lobby.QueueText);
            _cancelMatchBtn = GetButton(UIRefKeyConst.Lobby.CancelMatchBtn);

            _shopCardBtn = GetButton(UIRefKeyConst.Lobby.ShopCardBtn);
            _shopCardSub = GetText(UIRefKeyConst.Lobby.ShopCardSubText);
            _rankCardBtn = GetButton(UIRefKeyConst.Lobby.RankCardBtn);
            _replayCardBtn = GetButton(UIRefKeyConst.Lobby.ReplayCardBtn);
            _replayCardTitle = GetText(UIRefKeyConst.Lobby.ReplayCardTitleText);
            _replayCardSub = GetText(UIRefKeyConst.Lobby.ReplayCardSubText);

            ApplyStaticConfigTexts();

            AddClickListener(_logoutBtn, LoginCtrl.Logout);
            AddClickListener(_startMatchBtn, LobbyCtrl.StartMatch);
            AddClickListener(_cancelMatchBtn, LobbyCtrl.CancelMatch);
            AddClickListener(_shopCardBtn, ShopCtrl.Open);
            AddClickListener(_rankCardBtn, () => RankCtrl.Open(RankType.RankScore));
            AddClickListener(_replayCardBtn, ReplayCtrl.OpenList);

            AddEventListener(EventConst.PlayerUpdatedEvent, RefreshPlayer);
            AddEventListener(EventConst.ClockUpdatedEvent, RefreshClock);
            AddEventListener(EventConst.MatchUpdatedEvent, RefreshMatch);
        }

        public override void OnShow(object args = null)
        {
            RefreshPlayer();
            RefreshClock();
            RefreshMatch();
        }

        private void ApplyStaticConfigTexts()
        {
            var g = ConfigManager.Global;
            int bSize = g?.BoardSize ?? GameConst.FallbackBoardSize;
            long fee = g?.MatchEntryFee ?? GameConst.FallbackMatchEntryFee;
            string winStr = FormatUtil.FormatSignedInt(g?.ScoreWinDelta ?? GameConst.FallbackScoreWinDelta);
            string loseStr = FormatUtil.FormatSignedInt(g?.ScoreLoseDelta ?? GameConst.FallbackScoreLoseDelta);
            int replayHours = g?.ReplayRetentionHours ?? GameConst.FallbackReplayRetentionHours;
            string sectorName = g?.DefaultSectorName ?? GameConst.FallbackSectorName;
            long freeBeans = ConfigManager.GetFreeShopBeans();

            if (_sectorText != null) _sectorText.text = sectorName;
            if (_heroDescText != null)
            {
                _heroDescText.text =
                    $"{bSize}×{bSize} 标准棋盘 · 随机黑白 · 黑棋先手无禁手 · 入场 {fee} 豆 · 胜 {winStr} / 负 {loseStr} 积分 · {replayHours} 小时棋谱回放";
            }
            if (_startMatchBtnText != null)
            {
                _startMatchBtnText.text = $"开始快速匹配（入场 {fee} 豆）";
            }
            if (_shopCardSub != null)
            {
                _shopCardSub.text = $"每日免费领 {freeBeans} 豆 · 模拟购豆";
            }
            if (_replayCardTitle != null)
            {
                _replayCardTitle.text = $"{replayHours} 小时棋谱回放";
            }
            if (_replayCardSub != null)
            {
                _replayCardSub.text = $"复盘近 {replayHours} 逻辑小时终局对弈";
            }
        }

        private void RefreshPlayer()
        {
            var p = PlayerModel.Brief;
            if (p == null) return;
            if (_nicknameText != null) _nicknameText.text = p.Nickname;
            if (_beansText != null) _beansText.text = p.Beans.ToString();
            if (_scoreText != null) _scoreText.text = p.Score.ToString();
            if (_statsText != null) _statsText.text = $"{p.Wins}胜 {p.Losses}负 {p.Draws}和";
        }

        private void RefreshClock()
        {
            if (_clockText != null)
            {
                _clockText.text = $"逻辑时钟 {ClockModel.GetLogicalTimeText()}";
            }
        }

        private void RefreshMatch()
        {
            bool isMatching = LobbyModel.Matching;
            if (_startMatchBtn != null) _startMatchBtn.gameObject.SetActive(!isMatching);
            if (_matchingBoxGo != null) _matchingBoxGo.SetActive(isMatching);
            if (_queueText != null)
            {
                int q = LobbyModel.QueueSize > 0 ? LobbyModel.QueueSize : 1;
                _queueText.text = $"正在匹配棋友（队列人数：{q}）...";
            }
        }
    }
}
