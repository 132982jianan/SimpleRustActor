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

        /// <summary>初始化回放弹窗控件引用、静态标题、棋子精灵以及播控与事件监听</summary>
        public override void OnInit()
        {
            // 1. 绑定弹窗框架、左侧棋谱列表、右侧回放棋盘及底部播控按钮引用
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

            // 2. 隐藏列表行模板并根据全局回放保留时长填充标题与空列表提示
            if (_listTemplate != null) _listTemplate.SetActive(false);

            int hours = ConfigManager.Global?.ReplayRetentionHours ?? GameConst.FallbackReplayRetentionHours;
            if (_titleText != null) _titleText.text = $"{hours} 逻辑小时五子棋棋谱回放";
            if (_listEmptyText != null) _listEmptyText.text = $"近 {hours} 逻辑小时暂无终局棋谱";

            // 3. 运行时生成黑白棋子圆形精灵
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

            // 4. 绑定关闭、起点/上一步/播放暂停/下一步/终局按钮与回放数据更新事件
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

        /// <summary>弹窗显示时停止自动播放并刷新棋谱列表与棋盘区域</summary>
        public override void OnShow(object args = null)
        {
            // 1. 复位自动播放状态并刷新列表与棋盘视图
            StopPlay();
            RefreshList();
            RefreshBoard();
        }

        /// <summary>每帧驱动自动播放计时器，按固定步进间隔自动推进回放手数</summary>
        public override void OnUpdate(float dt)
        {
            // 1. 非自动播放状态直接返回
            if (!_playing) return;

            // 2. 累加计时，达到播放步进间隔时前进一步或到达终局后自动停止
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

        /// <summary>弹窗销毁时停止播放、清空棋子缓存并执行基类清理</summary>
        public override void OnDestroy()
        {
            // 1. 停止自动播放并清空棋子图像列表
            StopPlay();
            _stoneImages.Clear();

            // 2. 调用基类销毁逻辑释放事件与按钮监听
            base.OnDestroy();
        }

        /// <summary>响应遮罩或关闭按钮点击，隐藏回放弹窗</summary>
        private void OnCloseClick()
        {
            // 1. 通知 UIManager 关闭回放窗口
            UIManager.HideWindow(UIWindowConst.ReplayModalUI);
        }

        /// <summary>处理选中棋谱动作加载完成事件，默认定位到终局手数并刷新列表与棋盘</summary>
        private void OnActionsUpdated()
        {
            // 1. 停止自动播放并将回放游标定位至终局最后一步
            StopPlay();
            _cursor = ReplayModel.CurrentActions.Count;

            // 2. 刷新列表高亮项与棋盘重放画面
            RefreshList();
            RefreshBoard();
        }

        /// <summary>响应“起点”按钮点击，将棋盘回退到第 0 手空盘状态</summary>
        private void OnStartStepClick()
        {
            // 1. 停止自动播放，将游标置 0 并重绘棋盘
            StopPlay();
            _cursor = 0;
            RefreshBoard();
        }

        /// <summary>响应“上一步”按钮点击，将回放游标后退一手</summary>
        private void OnPrevStepClick()
        {
            // 1. 停止自动播放，将游标减 1（不小于 0）并重绘棋盘
            StopPlay();
            _cursor = Mathf.Max(0, _cursor - 1);
            RefreshBoard();
        }

        /// <summary>响应“下一步”按钮点击，将回放游标前进一手</summary>
        private void OnNextStepClick()
        {
            // 1. 停止自动播放，将游标加 1（不超过总动作数）并重绘棋盘
            StopPlay();
            _cursor = Mathf.Min(ReplayModel.CurrentActions.Count, _cursor + 1);
            RefreshBoard();
        }

        /// <summary>响应“终局”按钮点击，直接跳转到棋谱最后一步</summary>
        private void OnEndStepClick()
        {
            // 1. 停止自动播放，将游标置为总动作数并重绘棋盘
            StopPlay();
            _cursor = ReplayModel.CurrentActions.Count;
            RefreshBoard();
        }

        /// <summary>响应自动播放/暂停切换按钮，支持从终局重新从头播放</summary>
        private void OnTogglePlayClick()
        {
            // 1. 若当前正在自动播放则切换为暂停并返回
            if (_playing)
            {
                StopPlay();
                return;
            }

            // 2. 校验存在可回放动作，若游标已在末尾则重置回起点
            int total = ReplayModel.CurrentActions.Count;
            if (total == 0) return;
            if (_cursor >= total) _cursor = 0;

            // 3. 开启自动播放、重置计时器、更新按钮文案并刷新棋盘
            _playing = true;
            _playTimer = 0f;
            if (_playBtnText != null) _playBtnText.text = "暂停";
            RefreshBoard();
        }

        /// <summary>停止自动播放并恢复播放按钮文案为“自动播放”</summary>
        private void StopPlay()
        {
            // 1. 关闭播放标志、清零计时器并复位按钮文字
            _playing = false;
            _playTimer = 0f;
            if (_playBtnText != null) _playBtnText.text = "自动播放";
        }

        /// <summary>按回放棋谱的棋盘路数按需生成棋盘贴图与所有交点的棋子图像节点</summary>
        private void EnsureReplayGrid(int size)
        {
            // 1. 若已按相同尺寸构建过棋子网格则直接复用
            if (_builtBoardSize == size && _stoneImages.Count == size * size) return;
            _builtBoardSize = size;

            // 2. 重建棋盘网格贴图并清空旧棋子节点集合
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

            // 3. 计算棋盘像素边距、格距与棋子尺寸
            var layerRect = _stonesLayer.GetComponent<RectTransform>();
            float boardPx = layerRect != null && layerRect.rect.width >= 100f ? layerRect.rect.width : GameConst.ReplayBoardPixelSize;
            float margin = boardPx * UIThemeConst.GobanMarginRatio;
            float span = boardPx - margin * 2f;
            float step = span / (size - 1);
            float stoneSize = step * GameConst.StoneSizeFactor;

            // 4. 遍历全部交点实例化棋子 Image 节点并默认隐藏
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

        /// <summary>重建左侧棋谱摘要列表，高亮当前选中棋谱并绑定加载回调</summary>
        private void RefreshList()
        {
            // 1. 校验列表容器与模板并清理历史动态节点
            if (_listContent == null || _listTemplate == null) return;
            ClearDynamicChildren(_listContent, _listTemplate.name);

            // 2. 控制空列表提示显隐并准备选中态与普通态背景色
            var list = ReplayModel.List;
            if (_listEmptyText != null) _listEmptyText.gameObject.SetActive(list.Count == 0);

            long selectedId = ReplayModel.CurrentSummary?.ReplayId ?? 0L;
            Color selectedBg = UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.28f);
            Color normalBg = UIThemeConst.Hex(UIThemeConst.CardSurfaceHex, 0.85f);

            // 3. 逐条实例化棋谱列表项，填充对阵双方、手数、终局时间与点击加载事件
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

        /// <summary>按当前回放游标重演前 N 步动作并刷新棋盘落子与步骤状态说明</summary>
        private void RefreshBoard()
        {
            // 1. 切换未选中占位文案与右侧回放棋盘区域的显隐
            var summary = ReplayModel.CurrentSummary;
            bool hasSummary = summary != null;
            if (_placeholderText != null) _placeholderText.gameObject.SetActive(!hasSummary);
            if (_viewerRootGo != null) _viewerRootGo.SetActive(hasSummary);
            if (!hasSummary) return;

            // 2. 确保回放棋盘网格已按当前棋谱路数初始化
            int bSize = summary.BoardSize > 0 ? summary.BoardSize : (ConfigManager.Global?.BoardSize ?? GameConst.FallbackBoardSize);
            EnsureReplayGrid(bSize);

            // 3. 在临时棋盘数组中从第 1 步重演至当前游标位置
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

            // 4. 将重演后的棋盘状态同步到全部棋子 Image 精灵与显隐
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

            // 5. 格式化并更新当前手数与动作详情状态文本
            if (_statusText != null)
            {
                GomokuReplayAction curAction = (_cursor > 0 && _cursor <= actions.Count) ? actions[_cursor - 1] : null;
                _statusText.text = FormatUtil.FormatReplayAction(_cursor, curAction);
            }
        }
    }
}
