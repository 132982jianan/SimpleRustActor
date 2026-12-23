import { NetConst } from '../constant/NetConst';
import { proto } from '../proto/game_proto';

/**
 * 无状态文本与时间格式化工具类（严格按 Asia/Shanghai UTC+8 格式化，不依赖系统本地时区）。
 */
export class FormatUtil {
    public static formatShanghaiDateTime(epochMs: number): string {
        const shifted = new Date(epochMs + NetConst.ShanghaiUtcOffsetMs);
        const y = shifted.getUTCFullYear();
        const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
        const d = String(shifted.getUTCDate()).padStart(2, '0');
        const hh = String(shifted.getUTCHours()).padStart(2, '0');
        const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
        const ss = String(shifted.getUTCSeconds()).padStart(2, '0');
        return `${y}/${m}/${d} ${hh}:${mm}:${ss}`;
    }

    public static formatShanghaiShortDateTime(epochMs: number): string {
        const shifted = new Date(epochMs + NetConst.ShanghaiUtcOffsetMs);
        const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
        const d = String(shifted.getUTCDate()).padStart(2, '0');
        const hh = String(shifted.getUTCHours()).padStart(2, '0');
        const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
        return `${m}/${d} ${hh}:${mm}`;
    }

    public static formatShanghaiTimeOnly(epochMs: number): string {
        const shifted = new Date(epochMs + NetConst.ShanghaiUtcOffsetMs);
        const hh = String(shifted.getUTCHours()).padStart(2, '0');
        const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
        const ss = String(shifted.getUTCSeconds()).padStart(2, '0');
        return `${hh}:${mm}:${ss}`;
    }

    public static formatPriceFen(priceFen: number): string {
        if (priceFen <= 0) {
            return '免费领取';
        }
        return `¥${(priceFen / 100).toFixed(2)}`;
    }

    public static formatSignedDelta(delta: number): string {
        return delta >= 0 ? `+${delta}` : `${delta}`;
    }

    public static formatColorName(color: number): string {
        if (color === proto.GomokuPieceColor.GomokuPieceBlack) {
            return '黑棋';
        }
        if (color === proto.GomokuPieceColor.GomokuPieceWhite) {
            return '白棋';
        }
        return '和棋';
    }

    public static formatGameOverReason(reason: number): string {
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

    public static formatBoardCoord(x: number, y: number): string {
        const col = String.fromCharCode(65 + Math.max(0, Math.min(25, x)));
        return `${col}${y + 1}`;
    }

    public static formatReplayAction(index: number, kind: number, color: number, x: number, y: number): string {
        const side = this.formatColorName(color);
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

    public static formatError(err: unknown): string {
        if (err instanceof Error) {
            return err.message;
        }
        return String(err);
    }

    public static generateDefaultAccountName(): string {
        const suffix = Math.floor(1000 + Math.random() * 9000);
        return `${NetConst.DefaultAccountPrefix}${suffix}`;
    }
}
