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

        public static void Reset()
        {
            int bSize = ConfigManager.Global?.BoardSize ?? GameConst.FallbackBoardSize;
            RoomId = 0;
            ResizeBoard(bSize);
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

        public static void ResizeBoard(int boardSize)
        {
            BoardSize = boardSize > 0 ? boardSize : GameConst.FallbackBoardSize;
            Board = new GomokuPieceColor[BoardSize * BoardSize];
        }

        public static GomokuPieceColor GetMyColor()
        {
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
            return MyColor;
        }

        public static bool IsMyTurn()
        {
            GomokuPieceColor myColor = GetMyColor();
            return !Finished && myColor != GomokuPieceColor.GomokuPieceNone && CurrentTurn == myColor;
        }

        public static GomokuPieceColor GetStoneAt(int x, int y)
        {
            int idx = y * BoardSize + x;
            if (idx < 0 || idx >= Board.Length) return GomokuPieceColor.GomokuPieceNone;
            return Board[idx];
        }

        public static void SetStoneAt(int x, int y, GomokuPieceColor color)
        {
            int idx = y * BoardSize + x;
            if (idx >= 0 && idx < Board.Length)
            {
                Board[idx] = color;
            }
        }
    }
}
