using System.Collections.Generic;
using SimpleRustActor.AOT.Constant;
using SimpleRustActor.AOT.Core;
using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Proto;
using UnityEngine;
using UnityEngine.UI;

namespace SimpleRustActor.HotUpdate.Modules.Replay
{
    /*
     功能：72 逻辑小时五子棋棋谱回放弹窗纯 C# 视图，支持起点/上一步/0.6s 自动播放-暂停/下一步/终局。
     */
    public sealed class ReplayModalUI : BaseUI
    {
        private Button _backdropBtn;
        private Text _titleText;
        private Button _closeBtn;

        private Transform _listContent;
        private GameObject _listTemplate;
        private Text _listEmptyText;

        private Text _placeholderText;
        private GameObject _viewerRootGo;
        private RawImage _boardRawImg;
        private Transform _stonesLayer;
        private Text _statusText;

        private Button _startBtn;
        private Button _prevBtn;
        private Button _playBtn;
        private Text _playBtnText;
        private Button _nextBtn;
        private Button _endBtn;

        private Sprite _blackSprite;
        private Sprite _whiteSprite;

        private int _cursor;
        private bool _playing;
        private float _playTimer;
        private int _builtBoardSize;
        private readonly List<Image> _stoneImages = new List<Image>();

        public override void OnInit()
        {
            _backdropBtn = GetButton(UIRefKeyConst.ReplayModal.BackdropBtn);
            _titleText = GetText(UIRefKeyConst.ReplayModal.TitleText);
            _closeBtn = GetButton(UIRefKeyConst.ReplayModal.CloseBtn);

            _listContent = GetTransform(UIRefKeyConst.ReplayModal.ListContent);
            _listTemplate = GetGameObject(UIRefKeyConst.ReplayModal.ListTemplate);
            _listEmptyText = GetText(UIRefKeyConst.ReplayModal.ListEmptyText);

            _placeholderText = GetText(UIRefKeyConst.ReplayModal.PlaceholderText);
            _viewerRootGo = GetGameObject(UIRefKeyConst.ReplayModal.ViewerRoot);
            _boardRawImg = GetRawImage(UIRefKeyConst.ReplayModal.BoardTexture);
            _stonesLayer = GetTransform(UIRefKeyConst.ReplayModal.StonesLayer);
            _statusText = GetText(UIRefKeyConst.ReplayModal.StatusText);

            _startBtn = GetButton(UIRefKeyConst.ReplayModal.StartBtn);
            _prevBtn = GetButton(UIRefKeyConst.ReplayModal.PrevBtn);
            _playBtn = GetButton(UIRefKeyConst.ReplayModal.PlayBtn);
            _playBtnText = GetText(UIRefKeyConst.ReplayModal.PlayBtnText);
            _nextBtn = GetButton(UIRefKeyConst.ReplayModal.NextBtn);
            _endBtn = GetButton(UIRefKeyConst.ReplayModal.EndBtn);

            if (_listTemplate != null) _listTemplate.SetActive(false);

            int hours = ConfigManager.Global?.ReplayRetentionHours ?? GameConst.FallbackReplayRetentionHours;
            if (_titleText != null) _titleText.text = $"{hours} 逻辑小时五子棋棋谱回放";
            if (_listEmptyText != null) _listEmptyText.text = $"近 {hours} 逻辑小时暂无终局棋谱";

            _blackSprite = UIRuntimeHelper.CreateCircleSprite(
                UIThemeConst.DefaultCircleSpriteSize,
                UIThemeConst.PieceBlackFillHex,
                UIThemeConst.PieceBlackBorderHex,
                UIThemeConst.PieceBorderPx);
            _whiteSprite = UIRuntimeHelper.CreateCircleSprite(
                UIThemeConst.DefaultCircleSpriteSize,
                UIThemeConst.PieceWhiteFillHex,
                UIThemeConst.PieceWhiteBorderHex,
                UIThemeConst.PieceBorderPx);

            AddClickListener(_backdropBtn, OnCloseClick);
            AddClickListener(_closeBtn, OnCloseClick);
            AddClickListener(_startBtn, OnStartStepClick);
            AddClickListener(_prevBtn, OnPrevStepClick);
            AddClickListener(_playBtn, OnTogglePlayClick);
            AddClickListener(_nextBtn, OnNextStepClick);
            AddClickListener(_endBtn, OnEndStepClick);

            AddEventListener(EventConst.ReplayListUpdatedEvent, RefreshList);
            AddEventListener(EventConst.ReplayActionsUpdatedEvent, OnActionsUpdated);
        }

        public override void OnShow(object args = null)
        {
            StopPlay();
            RefreshList();
            RefreshBoard();
        }

        public override void OnUpdate(float dt)
        {
            if (!_playing) return;

            _playTimer += dt;
            if (_playTimer >= GameConst.ReplayAutoPlayIntervalSeconds)
            {
                _playTimer -= GameConst.ReplayAutoPlayIntervalSeconds;
                int total = ReplayModel.CurrentActions.Count;
                if (_cursor < total)
                {
                    _cursor++;
                    RefreshBoard();
                }
                else
                {
                    StopPlay();
                }
            }
        }

        public override void OnDestroy()
        {
            StopPlay();
            _stoneImages.Clear();
            base.OnDestroy();
        }

        private void OnCloseClick()
        {
            UIManager.HideWindow(UIWindowConst.ReplayModalUI);
        }

        private void OnActionsUpdated()
        {
            StopPlay();
            _cursor = ReplayModel.CurrentActions.Count;
            RefreshList();
            RefreshBoard();
        }

        private void OnStartStepClick()
        {
            StopPlay();
            _cursor = 0;
            RefreshBoard();
        }

        private void OnPrevStepClick()
        {
            StopPlay();
            _cursor = Mathf.Max(0, _cursor - 1);
            RefreshBoard();
        }

        private void OnNextStepClick()
        {
            StopPlay();
            _cursor = Mathf.Min(ReplayModel.CurrentActions.Count, _cursor + 1);
            RefreshBoard();
        }

        private void OnEndStepClick()
        {
            StopPlay();
            _cursor = ReplayModel.CurrentActions.Count;
            RefreshBoard();
        }

        private void OnTogglePlayClick()
        {
            if (_playing)
            {
                StopPlay();
                return;
            }

            int total = ReplayModel.CurrentActions.Count;
            if (total == 0) return;
            if (_cursor >= total) _cursor = 0;

            _playing = true;
            _playTimer = 0f;
            if (_playBtnText != null) _playBtnText.text = "暂停";
            RefreshBoard();
        }

        private void StopPlay()
        {
            _playing = false;
            _playTimer = 0f;
            if (_playBtnText != null) _playBtnText.text = "自动播放";
        }

        private void EnsureReplayGrid(int size)
        {
            if (_builtBoardSize == size && _stoneImages.Count == size * size) return;
            _builtBoardSize = size;

            if (_boardRawImg != null)
            {
                _boardRawImg.texture = UIRuntimeHelper.CreateGobanTexture(size, UIThemeConst.DefaultGobanTextureSize);
            }
            if (_stonesLayer != null)
            {
                ClearDynamicChildren(_stonesLayer, string.Empty);
            }
            _stoneImages.Clear();
            if (_stonesLayer == null) return;

            var layerRect = _stonesLayer.GetComponent<RectTransform>();
            float boardPx = layerRect != null && layerRect.rect.width >= 100f ? layerRect.rect.width : GameConst.ReplayBoardPixelSize;
            float margin = boardPx * UIThemeConst.GobanMarginRatio;
            float span = boardPx - margin * 2f;
            float step = span / (size - 1);
            float stoneSize = step * GameConst.StoneSizeFactor;

            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float px = -boardPx * 0.5f + margin + x * step;
                    float py = boardPx * 0.5f - (margin + y * step);

                    var stoneGo = new GameObject($"RStone_{x}_{y}", typeof(RectTransform), typeof(Image));
                    stoneGo.transform.SetParent(_stonesLayer, false);
                    var rt = stoneGo.GetComponent<RectTransform>();
                    rt.anchorMin = new Vector2(0.5f, 0.5f);
                    rt.anchorMax = new Vector2(0.5f, 0.5f);
                    rt.sizeDelta = new Vector2(stoneSize, stoneSize);
                    rt.anchoredPosition = new Vector2(px, py);

                    var img = stoneGo.GetComponent<Image>();
                    img.raycastTarget = false;
                    img.enabled = false;
                    _stoneImages.Add(img);
                }
            }
        }

        private void RefreshList()
        {
            if (_listContent == null || _listTemplate == null) return;
            ClearDynamicChildren(_listContent, _listTemplate.name);

            var list = ReplayModel.List;
            if (_listEmptyText != null) _listEmptyText.gameObject.SetActive(list.Count == 0);

            long selectedId = ReplayModel.CurrentSummary?.ReplayId ?? 0L;
            Color selectedBg = UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.28f);
            Color normalBg = UIThemeConst.Hex(UIThemeConst.CardSurfaceHex, 0.85f);

            for (int i = 0; i < list.Count; i++)
            {
                ReplaySummaryViewData g = list[i];
                GameObject itemGo = Object.Instantiate(_listTemplate, _listContent);
                itemGo.name = $"ReplayItem_{g.ReplayId}";
                itemGo.SetActive(true);

                var r = GetItemCollector(itemGo);
                if (r == null) continue;

                Image bg = r.Get<Image>(UIRefKeyConst.ReplayModal.ListItemBg);
                Button btn = r.Get<Button>(UIRefKeyConst.ReplayModal.ListItemBtn);
                Text titleTxt = r.Get<Text>(UIRefKeyConst.ReplayModal.ListItemTitleText);
                Text metaTxt = r.Get<Text>(UIRefKeyConst.ReplayModal.ListItemMetaText);

                if (bg != null) bg.color = g.ReplayId == selectedId ? selectedBg : normalBg;

                var names = new List<string>(g.Players.Count);
                for (int j = 0; j < g.Players.Count; j++)
                {
                    var p = g.Players[j];
                    string icon = p.Color == GomokuPieceColor.GomokuPieceBlack ? "[黑]" : "[白]";
                    names.Add(icon + p.Nickname);
                }

                if (titleTxt != null)
                {
                    titleTxt.text = $"棋谱 #{g.ReplayId} · {string.Join(" vs ", names)}";
                }
                if (metaTxt != null)
                {
                    string timeStr = UIRuntimeHelper.FormatShanghaiTime(g.EndedAt, TimeConst.ShortDateTimeFormat);
                    metaTxt.text = $"{g.MoveCount} 手 · 终局 {timeStr}";
                }
                if (btn != null)
                {
                    long capturedId = g.ReplayId;
                    btn.onClick.AddListener(() => ReplayCtrl.LoadReplay(capturedId));
                }
            }
        }

        private void RefreshBoard()
        {
            var summary = ReplayModel.CurrentSummary;
            bool hasSummary = summary != null;
            if (_placeholderText != null) _placeholderText.gameObject.SetActive(!hasSummary);
            if (_viewerRootGo != null) _viewerRootGo.SetActive(hasSummary);
            if (!hasSummary) return;

            int bSize = summary.BoardSize > 0 ? summary.BoardSize : (ConfigManager.Global?.BoardSize ?? GameConst.FallbackBoardSize);
            EnsureReplayGrid(bSize);

            var board = new GomokuPieceColor[bSize * bSize];
            var actions = ReplayModel.CurrentActions;
            int limit = Mathf.Min(_cursor, actions.Count);
            for (int i = 0; i < limit; i++)
            {
                GomokuReplayAction a = actions[i];
                if (a.Kind == GomokuReplayActionKind.GomokuReplayMove)
                {
                    int idx = a.Y * bSize + a.X;
                    if (idx >= 0 && idx < board.Length)
                    {
                        board[idx] = a.Color;
                    }
                }
            }

            for (int i = 0; i < board.Length && i < _stoneImages.Count; i++)
            {
                Image sImg = _stoneImages[i];
                if (board[i] == GomokuPieceColor.GomokuPieceBlack)
                {
                    sImg.sprite = _blackSprite;
                    sImg.enabled = true;
                }
                else if (board[i] == GomokuPieceColor.GomokuPieceWhite)
                {
                    sImg.sprite = _whiteSprite;
                    sImg.enabled = true;
                }
                else
                {
                    sImg.enabled = false;
                }
            }

            if (_statusText != null)
            {
                GomokuReplayAction curAction = (_cursor > 0 && _cursor <= actions.Count) ? actions[_cursor - 1] : null;
                _statusText.text = FormatUtil.FormatReplayAction(_cursor, curAction);
            }
        }
    }
}
