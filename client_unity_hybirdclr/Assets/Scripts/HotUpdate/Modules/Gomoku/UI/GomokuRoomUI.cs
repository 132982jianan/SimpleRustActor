using System.Collections.Generic;
using SimpleRustActor.AOT.Constant;
using SimpleRustActor.AOT.Core;
using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Modules.Chat;
using SimpleRustActor.HotUpdate.Modules.Player;
using SimpleRustActor.HotUpdate.Proto;
using UnityEngine;
using UnityEngine.UI;

namespace SimpleRustActor.HotUpdate.Modules.Gomoku
{
    /*
     功能：五子棋对弈房间与房聊纯 C# 视图，包含 15×15 棋盘落子、最新落子红点、双方执手座位卡与自动滚底房聊。
     */
    public sealed class GomokuRoomUI : BaseUI
    {
        private struct SeatCardRefs
        {
            public GameObject Root;
            public Image Bg;
            public Image Dot;
            public Text Name;
            public Text Meta;
        }

        private Text _roomTitleText;
        private Image _turnBadgeImg;
        private Text _turnText;
        private Text _stepText;

        private Button _offerDrawBtn;
        private Button _resignBtn;
        private Button _returnLobbyBtn;

        private SeatCardRefs[] _seatCards;

        private RawImage _boardRawImg;
        private Transform _cellsLayer;

        private Text _chatHeaderText;
        private ScrollRect _chatScroll;
        private Transform _chatContent;
        private GameObject _chatTemplate;
        private Text _chatEmptyText;
        private InputField _chatInput;
        private Button _sendChatBtn;

        private Sprite _blackSprite;
        private Sprite _whiteSprite;
        private Sprite _redDotSprite;

        private int _builtBoardSize;
        private float _boardPx;
        private float _margin;
        private float _step;
        private readonly List<Image> _stoneImages = new List<Image>();
        private readonly List<Button> _cellButtons = new List<Button>();
        private GameObject _redDotGo;

        /// <summary>初始化房间界面控件引用、动态生成棋子精灵并注册操作与领域事件监听</summary>
        public override void OnInit()
        {
            // 1. 绑定顶部状态栏、操作按钮、双方座位卡、棋盘容器与聊天区控件引用
            _roomTitleText = GetText(UIRefKeyConst.GomokuRoom.RoomTitleText);
            _turnBadgeImg = GetImage(UIRefKeyConst.GomokuRoom.TurnBadgeImg);
            _turnText = GetText(UIRefKeyConst.GomokuRoom.TurnText);
            _stepText = GetText(UIRefKeyConst.GomokuRoom.StepText);

            _offerDrawBtn = GetButton(UIRefKeyConst.GomokuRoom.OfferDrawBtn);
            _resignBtn = GetButton(UIRefKeyConst.GomokuRoom.ResignBtn);
            _returnLobbyBtn = GetButton(UIRefKeyConst.GomokuRoom.ReturnLobbyBtn);

            _seatCards = new[]
            {
                BindSeatCard(UIRefKeyConst.GomokuRoom.Seat0Prefix),
                BindSeatCard(UIRefKeyConst.GomokuRoom.Seat1Prefix),
            };

            _boardRawImg = GetRawImage(UIRefKeyConst.GomokuRoom.BoardTexture);
            _cellsLayer = GetTransform(UIRefKeyConst.GomokuRoom.CellsLayer);

            _chatHeaderText = GetText(UIRefKeyConst.GomokuRoom.ChatHeaderText);
            _chatScroll = GetScrollRect(UIRefKeyConst.GomokuRoom.ChatScroll);
            _chatContent = GetTransform(UIRefKeyConst.GomokuRoom.ChatContent);
            _chatTemplate = GetGameObject(UIRefKeyConst.GomokuRoom.ChatItemTemplate);
            _chatEmptyText = GetText(UIRefKeyConst.GomokuRoom.ChatEmptyText);
            _chatInput = GetInput(UIRefKeyConst.GomokuRoom.ChatInput);
            _sendChatBtn = GetButton(UIRefKeyConst.GomokuRoom.SendChatBtn);

            // 2. 隐藏聊天行模板并根据全局配置设置聊天标题与最大输入长度
            if (_chatTemplate != null) _chatTemplate.SetActive(false);

            var g = ConfigManager.Global;
            int historyLimit = g?.ChatHistoryLimit ?? GameConst.FallbackChatHistoryLimit;
            int maxLen = g?.ChatMaxContentLen ?? GameConst.FallbackChatMaxContentLen;
            if (_chatHeaderText != null) _chatHeaderText.text = $"房间聊天（近 {historyLimit} 条）";
            if (_chatInput != null) _chatInput.characterLimit = maxLen;

            // 3. 运行时生成黑棋、白棋与最新落子红点精灵贴图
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
            _redDotSprite = UIRuntimeHelper.CreateCircleSprite(
                UIThemeConst.LastMoveDotSpriteSize,
                UIThemeConst.LastMoveDotFillHex,
                UIThemeConst.LastMoveDotBorderHex,
                UIThemeConst.LastMoveDotBorderPx);

            // 4. 绑定求和、认输、返回大厅、发送聊天按钮及房间/聊天更新事件
            AddClickListener(_offerDrawBtn, GomokuCtrl.OfferDraw);
            AddClickListener(_resignBtn, GomokuCtrl.Resign);
            AddClickListener(_returnLobbyBtn, GomokuCtrl.ReturnLobby);
            AddClickListener(_sendChatBtn, OnSendChatClick);
            AddInputEndEditListener(_chatInput, OnChatInputSubmit);

            AddEventListener(EventConst.RoomUpdatedEvent, RefreshRoom);
            AddEventListener(EventConst.ChatUpdatedEvent, RefreshChats);
        }

        /// <summary>界面显示时立即同步渲染棋盘状态与房聊列表</summary>
        public override void OnShow(object args = null)
        {
            // 1. 刷新对局房间与聊天消息视图
            RefreshRoom();
            RefreshChats();
        }

        /// <summary>界面销毁时清理动态棋盘格按钮监听并释放引用列表</summary>
        public override void OnDestroy()
        {
            // 1. 移除全部动态创建格子的点击事件监听并清空缓存集合
            for (int i = 0; i < _cellButtons.Count; i++)
            {
                if (_cellButtons[i] != null)
                {
                    _cellButtons[i].onClick.RemoveAllListeners();
                }
            }
            _cellButtons.Clear();
            _stoneImages.Clear();

            // 2. 调用基类销毁逻辑清理通用事件与按钮监听
            base.OnDestroy();
        }

        /// <summary>按座位前缀批量绑定单个玩家座位卡的 UI 控件引用</summary>
        private SeatCardRefs BindSeatCard(string prefix)
        {
            // 1. 通过前缀拼接各子控件键名并返回座位卡引用结构体
            return new SeatCardRefs
            {
                Root = GetGameObject(prefix + UIRefKeyConst.GomokuRoom.SeatRootSuffix),
                Bg = GetImage(prefix + UIRefKeyConst.GomokuRoom.SeatBgSuffix),
                Dot = GetImage(prefix + UIRefKeyConst.GomokuRoom.SeatDotSuffix),
                Name = GetText(prefix + UIRefKeyConst.GomokuRoom.SeatNameSuffix),
                Meta = GetText(prefix + UIRefKeyConst.GomokuRoom.SeatMetaSuffix),
            };
        }

        /// <summary>监听聊天输入框结束编辑，按下回车键时快捷发送房聊</summary>
        private void OnChatInputSubmit(string _)
        {
            // 1. 检测到主键盘或小键盘回车按键时触发发送聊天
            if (Input.GetKeyDown(KeyCode.Return) || Input.GetKeyDown(KeyCode.KeypadEnter))
            {
                OnSendChatClick();
            }
        }

        /// <summary>响应发送聊天按钮，校验非空后提交房聊并清空输入框</summary>
        private void OnSendChatClick()
        {
            // 1. 读取并裁剪聊天输入文本，为空则直接忽略
            if (_chatInput == null) return;
            string text = FormatUtil.Trim(_chatInput.text);
            if (string.IsNullOrEmpty(text)) return;

            // 2. 委托聊天控制器发送消息并清空输入框
            ChatCtrl.SendRoomChat(text);
            _chatInput.text = string.Empty;
        }

        /// <summary>按指定棋盘路数按需生成棋盘木纹贴图、可点击交点按钮网格及最新落子红点</summary>
        private void EnsureBoardGrid(int size)
        {
            // 1. 若已按相同路数构建过完整网格则直接复用
            if (_builtBoardSize == size && _stoneImages.Count == size * size) return;
            _builtBoardSize = size;

            // 2. 生成棋盘网格贴图并清空旧交点子节点与缓存列表
            if (_boardRawImg != null)
            {
                _boardRawImg.texture = UIRuntimeHelper.CreateGobanTexture(size, UIThemeConst.DefaultGobanTextureSize);
            }
            if (_cellsLayer != null)
            {
                ClearDynamicChildren(_cellsLayer, string.Empty);
            }
            _stoneImages.Clear();
            _cellButtons.Clear();
            if (_cellsLayer == null) return;

            // 3. 计算棋盘像素尺寸、边距、格距及命中区域与棋子直径
            var layerRect = _cellsLayer.GetComponent<RectTransform>();
            _boardPx = layerRect != null && layerRect.rect.width >= 100f ? layerRect.rect.width : GameConst.RoomBoardPixelSize;
            _margin = _boardPx * UIThemeConst.GobanMarginRatio;
            float span = _boardPx - _margin * 2f;
            _step = span / (size - 1);
            float hitSize = _step * 0.94f;
            float stoneSize = _step * GameConst.StoneSizeFactor;

            // 4. 逐交点创建透明点击按钮与棋子图像节点并绑定落子回调
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float px = -_boardPx * 0.5f + _margin + x * _step;
                    float py = _boardPx * 0.5f - (_margin + y * _step);

                    var cellGo = new GameObject($"Cell_{x}_{y}", typeof(RectTransform), typeof(Image), typeof(Button));
                    cellGo.transform.SetParent(_cellsLayer, false);
                    var rt = cellGo.GetComponent<RectTransform>();
                    rt.anchorMin = new Vector2(0.5f, 0.5f);
                    rt.anchorMax = new Vector2(0.5f, 0.5f);
                    rt.sizeDelta = new Vector2(hitSize, hitSize);
                    rt.anchoredPosition = new Vector2(px, py);

                    var hitImg = cellGo.GetComponent<Image>();
                    hitImg.color = Color.clear;
                    hitImg.raycastTarget = true;

                    var btn = cellGo.GetComponent<Button>();
                    btn.targetGraphic = hitImg;
                    btn.transition = Selectable.Transition.None;
                    int cx = x;
                    int cy = y;
                    btn.onClick.AddListener(() => GomokuCtrl.PlaceStone(cx, cy));
                    _cellButtons.Add(btn);

                    var stoneGo = new GameObject("Stone", typeof(RectTransform), typeof(Image));
                    stoneGo.transform.SetParent(cellGo.transform, false);
                    var srt = stoneGo.GetComponent<RectTransform>();
                    srt.anchorMin = new Vector2(0.5f, 0.5f);
                    srt.anchorMax = new Vector2(0.5f, 0.5f);
                    srt.sizeDelta = new Vector2(stoneSize, stoneSize);
                    srt.anchoredPosition = Vector2.zero;

                    var sImg = stoneGo.GetComponent<Image>();
                    sImg.raycastTarget = false;
                    sImg.enabled = false;
                    _stoneImages.Add(sImg);
                }
            }

            // 5. 创建置于棋子顶层的最新落子红点标记节点（初始隐藏）
            _redDotGo = new GameObject("LastMoveRedDot", typeof(RectTransform), typeof(Image));
            _redDotGo.transform.SetParent(_cellsLayer, false);
            var drt = _redDotGo.GetComponent<RectTransform>();
            drt.anchorMin = new Vector2(0.5f, 0.5f);
            drt.anchorMax = new Vector2(0.5f, 0.5f);
            float dotSize = _step * GameConst.LastMoveDotSizeFactor;
            drt.sizeDelta = new Vector2(dotSize, dotSize);
            var dImg = _redDotGo.GetComponent<Image>();
            dImg.sprite = _redDotSprite;
            dImg.raycastTarget = false;
            _redDotGo.SetActive(false);
        }

        /// <summary>全量刷新房间号、回合指示、按钮可用性、双方座位卡、棋盘棋子与最新落子红点</summary>
        private void RefreshRoom()
        {
            // 1. 更新房间标题、当前回合提示文案、高亮徽标、总手数及操作按钮状态
            if (_roomTitleText != null) _roomTitleText.text = $"房间 #{GomokuModel.RoomId}";

            bool isMyTurn = GomokuModel.IsMyTurn();
            GomokuPieceColor myColor = GomokuModel.GetMyColor();
            if (_turnText != null)
            {
                if (GomokuModel.Finished)
                {
                    _turnText.text = "对局已结束";
                }
                else if (isMyTurn)
                {
                    string side = myColor == GomokuPieceColor.GomokuPieceBlack ? "黑棋" : "白棋";
                    _turnText.text = $"轮到你落子（{side}）";
                }
                else
                {
                    string side = GomokuModel.CurrentTurn == GomokuPieceColor.GomokuPieceBlack ? "黑棋" : "白棋";
                    _turnText.text = $"等待对手落子（{side}）";
                }
            }

            if (_turnBadgeImg != null)
            {
                _turnBadgeImg.color = isMyTurn
                    ? UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.28f)
                    : new Color(1f, 1f, 1f, 0.09f);
            }
            if (_stepText != null) _stepText.text = $"第 {GomokuModel.TotalSteps} 手";
            if (_offerDrawBtn != null) _offerDrawBtn.interactable = !GomokuModel.Finished && GomokuModel.PendingDrawOfferBy == 0;
            if (_resignBtn != null) _resignBtn.interactable = !GomokuModel.Finished;
            if (_returnLobbyBtn != null) _returnLobbyBtn.gameObject.SetActive(GomokuModel.Finished);

            // 2. 遍历渲染双方座位卡的执色图标、当前执手高亮、昵称与在线状态
            long myId = PlayerModel.GetPlayerId();
            Color activeSeatBg = UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.25f);
            Color idleSeatBg = UIThemeConst.Hex(UIThemeConst.CardSurfaceHex, 0.92f);

            for (int i = 0; i < _seatCards.Length; i++)
            {
                SeatCardRefs card = _seatCards[i];
                if (card.Root == null) continue;

                if (i < GomokuModel.Seats.Count)
                {
                    GomokuSeatData seat = GomokuModel.Seats[i];
                    card.Root.SetActive(true);
                    bool isTurn = !GomokuModel.Finished && GomokuModel.CurrentTurn == seat.Color;
                    if (card.Bg != null) card.Bg.color = isTurn ? activeSeatBg : idleSeatBg;
                    if (card.Dot != null)
                    {
                        card.Dot.sprite = seat.Color == GomokuPieceColor.GomokuPieceBlack ? _blackSprite : _whiteSprite;
                    }
                    if (card.Name != null)
                    {
                        string meTag = seat.PlayerId == myId ? " (我)" : string.Empty;
                        card.Name.text = seat.Nickname + meTag;
                    }
                    if (card.Meta != null)
                    {
                        string statusText = seat.Online
                            ? $"<color={UIThemeConst.AccentEmeraldHex}>在线</color>"
                            : $"<color={UIThemeConst.DangerSoftHex}>离线等待重连</color>";
                        card.Meta.text = $"积分 {seat.Score} · {statusText}";
                    }
                }
                else
                {
                    card.Root.SetActive(false);
                }
            }

            // 3. 确保棋盘网格已按当前尺寸就绪，并同步每个交点的黑白棋子显示
            int bSize = GomokuModel.BoardSize > 0 ? GomokuModel.BoardSize : GameConst.FallbackBoardSize;
            EnsureBoardGrid(bSize);

            for (int y = 0; y < bSize; y++)
            {
                for (int x = 0; x < bSize; x++)
                {
                    int idx = y * bSize + x;
                    if (idx >= _stoneImages.Count) continue;
                    GomokuPieceColor stone = GomokuModel.GetStoneAt(x, y);
                    Image sImg = _stoneImages[idx];
                    if (stone == GomokuPieceColor.GomokuPieceBlack)
                    {
                        sImg.sprite = _blackSprite;
                        sImg.enabled = true;
                    }
                    else if (stone == GomokuPieceColor.GomokuPieceWhite)
                    {
                        sImg.sprite = _whiteSprite;
                        sImg.enabled = true;
                    }
                    else
                    {
                        sImg.enabled = false;
                    }
                }
            }

            // 4. 将最新落子红点定位到最后一手坐标，无落子时隐藏
            if (_redDotGo != null)
            {
                if (GomokuModel.LastMove != null)
                {
                    float px = -_boardPx * 0.5f + _margin + GomokuModel.LastMove.X * _step;
                    float py = _boardPx * 0.5f - (_margin + GomokuModel.LastMove.Y * _step);
                    _redDotGo.GetComponent<RectTransform>().anchoredPosition = new Vector2(px, py);
                    _redDotGo.SetActive(true);
                }
                else
                {
                    _redDotGo.SetActive(false);
                }
            }
        }

        /// <summary>重建房间聊天消息列表并自动滚动到底部最新一条</summary>
        private void RefreshChats()
        {
            // 1. 校验聊天容器与模板并清理旧消息行
            if (_chatContent == null || _chatTemplate == null) return;
            ClearDynamicChildren(_chatContent, _chatTemplate.name);

            // 2. 控制空消息提示显隐，遍历聊天模型实例化渲染每条消息
            var chats = ChatModel.Messages;
            if (_chatEmptyText != null) _chatEmptyText.gameObject.SetActive(chats.Count == 0);

            for (int i = 0; i < chats.Count; i++)
            {
                ChatItemData m = chats[i];
                GameObject itemGo = Object.Instantiate(_chatTemplate, _chatContent);
                itemGo.name = $"Chat_{i + 1}";
                itemGo.SetActive(true);
                var itemRefs = GetItemCollector(itemGo);
                Text txt = itemRefs?.Get<Text>(UIRefKeyConst.GomokuRoom.ChatItemLineText);
                if (txt != null)
                {
                    txt.text = $"<color={UIThemeConst.AccentAmberLightHex}>{m.SenderName}:</color> {m.Content}";
                }
            }

            // 3. 将聊天滚动视图定位到底部显示最新消息
            if (_chatScroll != null)
            {
                UIRuntimeHelper.ScrollToBottom(_chatScroll);
            }
        }
    }
}
