import { NetConst } from '../constant/NetConst';
import { proto } from '../proto/game_proto';

/**
 * 无状态文本与时间格式化工具类（严格按 Asia/Shanghai UTC+8 格式化，不依赖系统本地时区）。
 */
export class FormatUtil {
    /** 将毫秒时间戳格式化为上海时区完整日期时间（YYYY/MM/DD HH:mm:ss） */
    public static formatShanghaiDateTime(epochMs: number): string {
        // 1. 偏移至 UTC+8 构造日期对象
        const shifted = new Date(epochMs + NetConst.ShanghaiUtcOffsetMs);
        // 2. 提取年月日与时分秒并补零对齐
        const y = shifted.getUTCFullYear();
        const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
        const d = String(shifted.getUTCDate()).padStart(2, '0');
        const hh = String(shifted.getUTCHours()).padStart(2, '0');
        const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
        const ss = String(shifted.getUTCSeconds()).padStart(2, '0');
        // 3. 拼接标准日期时间字符串
        return `${y}/${m}/${d} ${hh}:${mm}:${ss}`;
    }

    /** 将毫秒时间戳格式化为上海时区短日期时间（MM/DD HH:mm） */
    public static formatShanghaiShortDateTime(epochMs: number): string {
        // 1. 偏移至 UTC+8 构造日期对象
        const shifted = new Date(epochMs + NetConst.ShanghaiUtcOffsetMs);
        // 2. 提取月日与时分并补零对齐
        const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
        const d = String(shifted.getUTCDate()).padStart(2, '0');
        const hh = String(shifted.getUTCHours()).padStart(2, '0');
        const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
        // 3. 拼接短格式时间字符串
        return `${m}/${d} ${hh}:${mm}`;
    }

    /** 将毫秒时间戳格式化为上海时区时分秒（HH:mm:ss） */
    public static formatShanghaiTimeOnly(epochMs: number): string {
        // 1. 偏移至 UTC+8 构造日期对象
        const shifted = new Date(epochMs + NetConst.ShanghaiUtcOffsetMs);
        // 2. 提取时分秒并补零对齐
        const hh = String(shifted.getUTCHours()).padStart(2, '0');
        const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
        const ss = String(shifted.getUTCSeconds()).padStart(2, '0');
        // 3. 拼接纯时间字符串
        return `${hh}:${mm}:${ss}`;
    }

    /** 将以分为单位的商品价格格式化为人民币展示文本 */
    public static formatPriceFen(priceFen: number): string {
        // 1. 非正价格直接展示为免费领取
        if (priceFen <= 0) {
            return '免费领取';
        }
        // 2. 将分换算为元并保留两位小数
        return `¥${(priceFen / 100).toFixed(2)}`;
    }

    /** 将数值变化量格式化为带正负号的字符串 */
    public static formatSignedDelta(delta: number): string {
        // 1. 非负数前缀 '+'，负数保持原负号
        return delta >= 0 ? `+${delta}` : `${delta}`;
    }

    /** 将棋子颜色枚举值格式化为中文方称谓 */
    public static formatColorName(color: number): string {
        // 1. 分别匹配黑棋、白棋枚举值，其余归为和棋
        if (color === proto.GomokuPieceColor.GomokuPieceBlack) {
            return '黑棋';
        }
        if (color === proto.GomokuPieceColor.GomokuPieceWhite) {
            return '白棋';
        }
        return '和棋';
    }

    /** 将五子棋终局原因枚举映射为中文描述 */
    public static formatGameOverReason(reason: number): string {
        // 1. 根据终局原因枚举返回对应中文说明
        switch (reason) {
            case proto.GomokuGameOverReason.GomokuGameOverFiveInRow:
                return '五子连珠获胜';
            case proto.GomokuGameOverReason.GomokuGameOverResign:
                return '一方主动认输';
            case proto.GomokuGameOverReason.GomokuGameOverDrawAgree:
                return '双方协议和棋';
            case proto.GomokuGameOverReason.GomokuGameOverBoardFull:
                return '棋盘满子判和';
            default:
                return '对局结束';
        }
    }

    /** 将棋盘行列索引格式化为字母+数字坐标（如 A1） */
    public static formatBoardCoord(x: number, y: number): string {
        // 1. 将横坐标钳制到 0~25 并映射为大写字母 A~Z
        const col = String.fromCharCode(65 + Math.max(0, Math.min(25, x)));
        // 2. 纵坐标转为 1 基序号并拼接返回
        return `${col}${y + 1}`;
    }

    /** 将棋谱回放单步动作格式化为可读的中文解说文本 */
    public static formatReplayAction(index: number, kind: number, color: number, x: number, y: number): string {
        // 1. 解析当前动作对应的执棋方名称
        const side = this.formatColorName(color);
        // 2. 按回放动作类型拼接对应的中文步骤描述
        switch (kind) {
            case proto.GomokuReplayActionKind.GomokuReplayMove:
                return `第 ${index} 步：${side} 落子 (${this.formatBoardCoord(x, y)})`;
            case proto.GomokuReplayActionKind.GomokuReplayResign:
                return `第 ${index} 步：${side} 主动认输`;
            case proto.GomokuReplayActionKind.GomokuReplayOfferDraw:
                return `第 ${index} 步：${side} 发起求和`;
            case proto.GomokuReplayActionKind.GomokuReplayRejectDraw:
                return `第 ${index} 步：${side} 拒绝求和`;
            case proto.GomokuReplayActionKind.GomokuReplayAcceptDraw:
                return `第 ${index} 步：${side} 同意和棋`;
            default:
                return `第 ${index} 步：未知动作`;
        }
    }

    /** 将未知异常对象安全提取为可读错误消息文本 */
    public static formatError(err: unknown): string {
        // 1. Error 实例优先取 message，其余兜底转为字符串
        if (err instanceof Error) {
            return err.message;
        }
        return String(err);
    }

    /** 生成带四位随机数字后缀的默认游客账号名 */
    public static generateDefaultAccountName(): string {
        // 1. 生成 [1000, 9999] 区间随机整数后缀
        const suffix = Math.floor(1000 + Math.random() * 9000);
        // 2. 拼接默认账号前缀并返回
        return `${NetConst.DefaultAccountPrefix}${suffix}`;
    }
}
