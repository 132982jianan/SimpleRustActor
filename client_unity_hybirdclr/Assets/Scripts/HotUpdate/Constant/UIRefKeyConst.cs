namespace SimpleRustActor.HotUpdate.Constant
{
    /*
     功能：全部 10 个 UI Prefab 与列表项模板的 UIReferenceCollector 控件语义 Key 常量总表。
          Editor/UIPrefabBuilder 写入引用与 HotUpdate BaseUI.Get<T>() 读取引用共享此表，彻底消除拼写漂移与硬编码。
     */
    public static class UIRefKeyConst
    {
        public static class Login
        {
            public const string SubTitleText = "SubTitleText";
            public const string AccountInput = "AccountInput";
            public const string PortalInput = "PortalInput";
            public const string LoginBtn = "LoginBtn";
            public const string LoginBtnText = "LoginBtnText";
        }

        public static class Lobby
        {
            public const string SectorText = "SectorText";
            public const string ClockText = "ClockText";
            public const string NicknameText = "NicknameText";
            public const string BeansText = "BeansText";
            public const string ScoreText = "ScoreText";
            public const string StatsText = "StatsText";
            public const string LogoutBtn = "LogoutBtn";
            public const string HeroDescText = "HeroDescText";
            public const string StartMatchBtn = "StartMatchBtn";
            public const string StartMatchBtnText = "StartMatchBtnText";
            public const string MatchingBox = "MatchingBox";
            public const string QueueText = "QueueText";
            public const string CancelMatchBtn = "CancelMatchBtn";
            public const string ShopCardBtn = "ShopCardBtn";
            public const string ShopCardSubText = "ShopCardSubText";
            public const string RankCardBtn = "RankCardBtn";
            public const string ReplayCardBtn = "ReplayCardBtn";
            public const string ReplayCardTitleText = "ReplayCardTitleText";
            public const string ReplayCardSubText = "ReplayCardSubText";
        }

        public static class GomokuRoom
        {
            public const string RoomTitleText = "RoomTitleText";
            public const string TurnBadgeImg = "TurnBadgeImg";
            public const string TurnText = "TurnText";
            public const string StepText = "StepText";
            public const string OfferDrawBtn = "OfferDrawBtn";
            public const string ResignBtn = "ResignBtn";
            public const string ReturnLobbyBtn = "ReturnLobbyBtn";
            public const string BoardTexture = "BoardTexture";
            public const string CellsLayer = "CellsLayer";
            public const string ChatHeaderText = "ChatHeaderText";
            public const string ChatScroll = "ChatScroll";
            public const string ChatContent = "ChatContent";
            public const string ChatItemTemplate = "ChatItemTemplate";
            public const string ChatEmptyText = "ChatEmptyText";
            public const string ChatInput = "ChatInput";
            public const string SendChatBtn = "SendChatBtn";

            public const string Seat0Prefix = "Seat0";
            public const string Seat1Prefix = "Seat1";
            public const string SeatRootSuffix = "Root";
            public const string SeatBgSuffix = "Bg";
            public const string SeatDotSuffix = "Dot";
            public const string SeatNameSuffix = "Name";
            public const string SeatMetaSuffix = "Meta";

            public const string ChatItemLineText = "LineText";
        }

        public static class DrawOfferModal
        {
            public const string DescText = "DescText";
            public const string AcceptBtn = "AcceptBtn";
            public const string RejectBtn = "RejectBtn";
        }

        public static class GameOverModal
        {
            public const string TitleText = "TitleText";
            public const string ReasonText = "ReasonText";
            public const string TableBody = "TableBody";
            public const string RowTemplate = "RowTemplate";
            public const string ReturnLobbyBtn = "ReturnLobbyBtn";

            public const string RowNameText = "NameText";
            public const string RowColorText = "ColorText";
            public const string RowScoreDeltaText = "ScoreDeltaText";
            public const string RowNewScoreText = "NewScoreText";
            public const string RowNewBeansText = "NewBeansText";
        }

        public static class ShopModal
        {
            public const string BackdropBtn = "BackdropBtn";
            public const string TitleText = "TitleText";
            public const string CloseBtn = "CloseBtn";
            public const string ShopGrid = "ShopGrid";
            public const string CardTemplate = "CardTemplate";

            public const string CardNameText = "NameText";
            public const string CardBeansText = "BeansText";
            public const string CardPriceText = "PriceText";
            public const string CardLimitText = "LimitText";
            public const string CardBuyBtn = "BuyBtn";
            public const string CardBuyBtnText = "BuyBtnText";
        }

        public static class RankModal
        {
            public const string BackdropBtn = "BackdropBtn";
            public const string CloseBtn = "CloseBtn";
            public const string TabBar = "TabBar";
            public const string TabTemplate = "TabTemplate";
            public const string SelfText = "SelfText";
            public const string ValueColText = "ValueColText";
            public const string RankContent = "RankContent";
            public const string RowTemplate = "RowTemplate";
            public const string EmptyText = "EmptyText";

            public const string TabBtn = "Btn";
            public const string TabBg = "Bg";
            public const string TabText = "Text";

            public const string RowRankText = "RankText";
            public const string RowNameText = "NameText";
            public const string RowScoreText = "ScoreText";
        }

        public static class ReplayModal
        {
            public const string BackdropBtn = "BackdropBtn";
            public const string TitleText = "TitleText";
            public const string CloseBtn = "CloseBtn";
            public const string ListContent = "ListContent";
            public const string ListTemplate = "ListTemplate";
            public const string ListEmptyText = "ListEmptyText";
            public const string PlaceholderText = "PlaceholderText";
            public const string ViewerRoot = "ViewerRoot";
            public const string BoardTexture = "BoardTexture";
            public const string StonesLayer = "StonesLayer";
            public const string StatusText = "StatusText";
            public const string StartBtn = "StartBtn";
            public const string PrevBtn = "PrevBtn";
            public const string PlayBtn = "PlayBtn";
            public const string PlayBtnText = "PlayBtnText";
            public const string NextBtn = "NextBtn";
            public const string EndBtn = "EndBtn";

            public const string ListItemBg = "Bg";
            public const string ListItemBtn = "Btn";
            public const string ListItemTitleText = "TitleText";
            public const string ListItemMetaText = "MetaText";
        }

        public static class Toast
        {
            public const string CardBg = "CardBg";
            public const string AccentImg = "AccentImg";
            public const string MessageText = "MessageText";
        }

        public static class Waiting
        {
            public const string TipText = "TipText";
        }
    }
}
