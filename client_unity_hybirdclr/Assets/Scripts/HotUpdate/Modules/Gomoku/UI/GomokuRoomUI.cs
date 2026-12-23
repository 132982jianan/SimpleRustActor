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

        public override void OnInit()
        {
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

            if (_chatTemplate != null) _chatTemplate.SetActive(false);

            var g = ConfigManager.Global;
            int historyLimit = g?.ChatHistoryLimit ?? GameConst.FallbackChatHistoryLimit;
            int maxLen = g?.ChatMaxContentLen ?? GameConst.FallbackChatMaxContentLen;
            if (_chatHeaderText != null) _chatHeaderText.text = $"房间聊天（近 {historyLimit} 条）";
            if (_chatInput != null) _chatInput.characterLimit = maxLen;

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

            AddClickListener(_offerDrawBtn, GomokuCtrl.OfferDraw);
            AddClickListener(_resignBtn, GomokuCtrl.Resign);
            AddClickListener(_returnLobbyBtn, GomokuCtrl.ReturnLobby);
            AddClickListener(_sendChatBtn, OnSendChatClick);
            AddInputEndEditListener(_chatInput, OnChatInputSubmit);

            AddEventListener(EventConst.RoomUpdatedEvent, RefreshRoom);
            AddEventListener(EventConst.ChatUpdatedEvent, RefreshChats);
        }

        public override void OnShow(object args = null)
        {
            RefreshRoom();
            RefreshChats();
        }

        public override void OnDestroy()
        {
            for (int i = 0; i < _cellButtons.Count; i++)
            {
                if (_cellButtons[i] != null)
                {
                    _cellButtons[i].onClick.RemoveAllListeners();
                }
            }
            _cellButtons.Clear();
            _stoneImages.Clear();
            base.OnDestroy();
        }

        private SeatCardRefs BindSeatCard(string prefix)
        {
            return new SeatCardRefs
            {
                Root = GetGameObject(prefix + UIRefKeyConst.GomokuRoom.SeatRootSuffix),
                Bg = GetImage(prefix + UIRefKeyConst.GomokuRoom.SeatBgSuffix),
                Dot = GetImage(prefix + UIRefKeyConst.GomokuRoom.SeatDotSuffix),
                Name = GetText(prefix + UIRefKeyConst.GomokuRoom.SeatNameSuffix),
                Meta = GetText(prefix + UIRefKeyConst.GomokuRoom.SeatMetaSuffix),
            };
        }

        private void OnChatInputSubmit(string _)
        {
            if (Input.GetKeyDown(KeyCode.Return) || Input.GetKeyDown(KeyCode.KeypadEnter))
            {
                OnSendChatClick();
            }
        }

        private void OnSendChatClick()
        {
            if (_chatInput == null) return;
            string text = FormatUtil.Trim(_chatInput.text);
            if (string.IsNullOrEmpty(text)) return;

            ChatCtrl.SendRoomChat(text);
            _chatInput.text = string.Empty;
        }

        private void EnsureBoardGrid(int size)
        {
            if (_builtBoardSize == size && _stoneImages.Count == size * size) return;
            _builtBoardSize = size;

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

            var layerRect = _cellsLayer.GetComponent<RectTransform>();
            _boardPx = layerRect != null && layerRect.rect.width >= 100f ? layerRect.rect.width : GameConst.RoomBoardPixelSize;
            _margin = _boardPx * UIThemeConst.GobanMarginRatio;
            float span = _boardPx - _margin * 2f;
            _step = span / (size - 1);
            float hitSize = _step * 0.94f;
            float stoneSize = _step * GameConst.StoneSizeFactor;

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

        private void RefreshRoom()
        {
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

        private void RefreshChats()
        {
            if (_chatContent == null || _chatTemplate == null) return;
            ClearDynamicChildren(_chatContent, _chatTemplate.name);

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

            if (_chatScroll != null)
            {
                UIRuntimeHelper.ScrollToBottom(_chatScroll);
            }
        }
    }
}
