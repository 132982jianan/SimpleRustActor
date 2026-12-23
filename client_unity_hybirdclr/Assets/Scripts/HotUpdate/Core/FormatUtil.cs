using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Core
{
    /*
     功能：无状态展示文案与字符串格式化工具类（价格、带符号积分、终局原因、棋谱单步动作、空白裁剪）。
     */
    public static class FormatUtil
    {
        public static string Trim(string str)
        {
            return string.IsNullOrEmpty(str) ? string.Empty : str.Trim();
        }

        public static string FormatPriceFen(int fen)
        {
            if (fen <= 0) return "免费";
            return $"¥{(fen / (double)GameConst.FenPerYuan):F2}（模拟）";
        }

        public static string FormatSignedInt(int val)
        {
            return val >= 0 ? $"+{val}" : val.ToString();
        }

        public static string FormatGameOverReason(GomokuGameOverReason reason, int boardSize)
        {
            int size = boardSize > 0 ? boardSize : GameConst.FallbackBoardSize;
            switch (reason)
            {
                case GomokuGameOverReason.GomokuGameOverFiveInRow:
                    return "五子连珠获胜";
                case GomokuGameOverReason.GomokuGameOverResign:
                    return "一方主动认输";
                case GomokuGameOverReason.GomokuGameOverDrawAgree:
                    return "双方协议和棋";
                case GomokuGameOverReason.GomokuGameOverBoardFull:
                    return $"棋盘 {size * size} 格满子判和";
                default:
                    return "对局结束";
            }
        }

        public static string FormatReplayAction(int stepIndex, GomokuReplayAction action)
        {
            if (stepIndex <= 0) return "开局初始棋盘";
            if (action == null) return string.Empty;

            string side = action.Color == GomokuPieceColor.GomokuPieceBlack ? "黑棋" : "白棋";
            switch (action.Kind)
            {
                case GomokuReplayActionKind.GomokuReplayMove:
                    return $"第 {stepIndex} 步：{side} 落子 ({action.X}, {action.Y})";
                case GomokuReplayActionKind.GomokuReplayResign:
                    return $"第 {stepIndex} 步：{side} 认输";
                case GomokuReplayActionKind.GomokuReplayOfferDraw:
                    return $"第 {stepIndex} 步：{side} 发起求和";
                case GomokuReplayActionKind.GomokuReplayRejectDraw:
                    return $"第 {stepIndex} 步：{side} 拒绝求和";
                case GomokuReplayActionKind.GomokuReplayAcceptDraw:
                    return $"第 {stepIndex} 步：{side} 同意和棋";
                default:
                    return string.Empty;
            }
        }
    }
}
