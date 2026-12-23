using System.Collections.Generic;
using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Modules.Player;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Gomoku
{
    public sealed class GomokuSeatData
    {
        public long PlayerId;
        public string Nickname;
        public int Score;
        public long Beans;
        public GomokuPieceColor Color;
        public bool Online;
    }

    public sealed class GomokuMovePoint
    {
        public int Step;
        public int X;
        public int Y;
        public GomokuPieceColor Color;
    }

    public sealed class DrawOfferData
    {
        public long PlayerId;
        public string Nickname;
    }

    public sealed class GameOverViewData
    {
        public long RoomId;
        public GomokuPieceColor WinnerColor;
        public long WinnerPlayerId;
        public GomokuGameOverReason Reason;
        public List<GomokuSettleDetail> Details = new List<GomokuSettleDetail>();
    }

    /*
     功能：五子棋对局房间数据模型，维护棋盘网格、双方座位、当前执手、最新落子、求和协商与终局结算明细。
     */
    public static class GomokuModel
    {
        public static long RoomId { get; set; }
        public static int BoardSize { get; private set; } = GameConst.FallbackBoardSize;
        public static GomokuPieceColor[] Board { get; private set; } = new GomokuPieceColor[GameConst.FallbackBoardSize * GameConst.FallbackBoardSize];
        public static List<GomokuSeatData> Seats { get; } = new List<GomokuSeatData>();
        public static GomokuPieceColor MyColor { get; set; } = GomokuPieceColor.GomokuPieceNone;
        public static GomokuPieceColor CurrentTurn { get; set; } = GomokuPieceColor.GomokuPieceBlack;
        public static GomokuMovePoint LastMove { get; set; }
        public static int TotalSteps { get; set; }
        public static bool Finished { get; set; }
        public static long PendingDrawOfferBy { get; set; }
        public static DrawOfferData IncomingDrawFrom { get; set; }
        public static GameOverViewData GameOver { get; set; }

        /// <summary>重置五子棋房间的棋盘网格、座位列表、回合及结算状态</summary>
        public static void Reset()
        {
            // 1. 按全局配置读取默认棋盘尺寸并重建空棋盘
            int bSize = ConfigManager.Global?.BoardSize ?? GameConst.FallbackBoardSize;
            RoomId = 0;
            ResizeBoard(bSize);

            // 2. 清空座位、执手、手数、求和与终局结算状态
            Seats.Clear();
            MyColor = GomokuPieceColor.GomokuPieceNone;
            CurrentTurn = GomokuPieceColor.GomokuPieceBlack;
            LastMove = null;
            TotalSteps = 0;
            Finished = false;
            PendingDrawOfferBy = 0;
            IncomingDrawFrom = null;
            GameOver = null;
        }

        /// <summary>按指定棋盘边长重新分配一维棋盘格子数组</summary>
        public static void ResizeBoard(int boardSize)
        {
            // 1. 校验边长合法性并重新初始化棋盘数组
            BoardSize = boardSize > 0 ? boardSize : GameConst.FallbackBoardSize;
            Board = new GomokuPieceColor[BoardSize * BoardSize];
        }

        /// <summary>获取当前登录玩家在本局中的棋子颜色</summary>
        public static GomokuPieceColor GetMyColor()
        {
            // 1. 优先通过当前玩家 ID 在房间座位列表中匹配对应棋色
            long myId = PlayerModel.GetPlayerId();
            if (myId != 0)
            {
                for (int i = 0; i < Seats.Count; i++)
                {
                    if (Seats[i].PlayerId == myId)
                    {
                        return Seats[i].Color;
                    }
                }
            }

            // 2. 座位尚未就绪时回退使用匹配成功时缓存的 MyColor
            return MyColor;
        }

        /// <summary>判断当前对局是否未结束且轮到本方执手落子</summary>
        public static bool IsMyTurn()
        {
            // 1. 获取本方棋色并校验未终局、棋色有效且与当前回合一致
            GomokuPieceColor myColor = GetMyColor();
            return !Finished && myColor != GomokuPieceColor.GomokuPieceNone && CurrentTurn == myColor;
        }

        /// <summary>读取棋盘坐标 (x, y) 处的棋子颜色，越界时返回空位</summary>
        public static GomokuPieceColor GetStoneAt(int x, int y)
        {
            // 1. 计算一维索引，做边界校验后返回对应格子棋色
            int idx = y * BoardSize + x;
            if (idx < 0 || idx >= Board.Length) return GomokuPieceColor.GomokuPieceNone;
            return Board[idx];
        }

        /// <summary>将棋盘坐标 (x, y) 处的格子设置为指定棋子颜色</summary>
        public static void SetStoneAt(int x, int y, GomokuPieceColor color)
        {
            // 1. 计算一维索引，在合法范围内写入棋子颜色
            int idx = y * BoardSize + x;
            if (idx >= 0 && idx < Board.Length)
            {
                Board[idx] = color;
            }
        }
    }
}
