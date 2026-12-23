using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Core
{
    /*
     功能：无状态展示文案与字符串格式化工具类（价格、带符号积分、终局原因、棋谱单步动作、空白裁剪）。
     */
    public static class FormatUtil
    {
        /// <summary>安全裁剪字符串首尾空白，空引用返回空串</summary>
        public static string Trim(string str)
        {
            // 1. 判空后返回去空白结果
            return string.IsNullOrEmpty(str) ? string.Empty : str.Trim();
        }

        /// <summary>将分为单位的商品价格格式化为“免费”或模拟人民币文案</summary>
        public static string FormatPriceFen(int fen)
        {
            // 1. 非正数价格返回免费，否则按分元换算比例格式化为两位小数金额
            if (fen <= 0) return "免费";
            return $"¥{(fen / (double)GameConst.FenPerYuan):F2}（模拟）";
        }

        /// <summary>将整数格式化为显式带正负号的变动数值文本</summary>
        public static string FormatSignedInt(int val)
        {
            // 1. 非负数补充加号前缀，负数直接转字符串
            return val >= 0 ? $"+{val}" : val.ToString();
        }

        /// <summary>将五子棋终局原因枚举映射为中文结算说明</summary>
        public static string FormatGameOverReason(GomokuGameOverReason reason, int boardSize)
        {
            // 1. 兜底棋盘尺寸并按终局枚举分支返回对应中文描述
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

        /// <summary>将复盘中的单步棋谱动作格式化为可读的中文步数播报</summary>
        public static string FormatReplayAction(int stepIndex, GomokuReplayAction action)
        {
            // 1. 第 0 步返回开局提示，动作对象为空返回空串
            if (stepIndex <= 0) return "开局初始棋盘";
            if (action == null) return string.Empty;

            // 2. 根据执子颜色与动作类型拼装对应中文播报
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
