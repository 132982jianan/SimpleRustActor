import { ConfigManager } from '../../../config/ConfigManager';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';

export interface ReplaySeatView {
    playerId: number;
    nickname: string;
    color: number;
}

export interface ReplaySummaryView {
    replayId: number;
    endedAt: number;
    expiresAt: number;
    players: ReplaySeatView[];
    winner: number;
    reason: number;
    moveCount: number;
    boardSize: number;
}

export interface ReplayActionView {
    kind: number;
    color: number;
    x: number;
    y: number;
}

/**
 * 72 逻辑小时棋谱回放模型（含当前播放步进与自动播放状态）。
 */
export class ReplayModel {
    private static list: ReplaySummaryView[] = [];
    private static selectedSummary: ReplaySummaryView | null = null;
    private static actions: ReplayActionView[] = [];
    private static cursor = 0;
    private static playing = false;

    public static applyList(games?: proto.IGomokuReplaySummary[] | null): void {
        const defaultBoardSize = ConfigManager.global().boardSize;
        this.list = (games ?? []).map((g) => ({
            replayId: ProtoCodec.toSafeNumber(g.replayId),
            endedAt: ProtoCodec.toSafeNumber(g.endedAt),
            expiresAt: ProtoCodec.toSafeNumber(g.expiresAt),
            players: (g.players ?? []).map((p) => ({
                playerId: ProtoCodec.toSafeNumber(p.playerId),
                nickname: p.nickname || '',
                color: p.color ?? proto.GomokuPieceColor.GomokuPieceNone,
            })),
            winner: g.winner ?? proto.GomokuPieceColor.GomokuPieceNone,
            reason: g.reason ?? proto.GomokuGameOverReason.GomokuGameOverNone,
            moveCount: g.moveCount ?? 0,
            boardSize: g.boardSize ?? defaultBoardSize,
        }));
    }

    public static applyActions(replayId: number, rawActions?: proto.IGomokuReplayAction[] | null): void {
        this.selectedSummary = this.list.find((item) => item.replayId === replayId) ?? null;
        this.actions = (rawActions ?? []).map((a) => ({
            kind: a.kind ?? proto.GomokuReplayActionKind.GomokuReplayUnknown,
            color: a.color ?? proto.GomokuPieceColor.GomokuPieceNone,
            x: a.x ?? 0,
            y: a.y ?? 0,
        }));
        this.cursor = 0;
        this.playing = false;
    }

    public static clearSelection(): void {
        this.selectedSummary = null;
        this.actions = [];
        this.cursor = 0;
        this.playing = false;
    }

    public static setCursor(step: number): void {
        this.cursor = Math.max(0, Math.min(this.actions.length, step));
        if (this.cursor >= this.actions.length) {
            this.playing = false;
        }
    }

    public static setPlaying(playing: boolean): void {
        if (playing && this.cursor >= this.actions.length) {
            this.cursor = 0;
        }
        this.playing = playing && this.actions.length > 0;
    }

    public static getList(): readonly ReplaySummaryView[] {
        return this.list;
    }

    public static getSelectedSummary(): ReplaySummaryView | null {
        return this.selectedSummary;
    }

    public static getActions(): readonly ReplayActionView[] {
        return this.actions;
    }

    public static getCursor(): number {
        return this.cursor;
    }

    public static isPlaying(): boolean {
        return this.playing;
    }

    /**
     * 根据当前回放游标 cursor 重建棋盘数组与最新落子坐标。
     */
    public static buildBoardAtCursor(): {
        boardSize: number;
        board: number[];
        lastMove: { x: number; y: number } | null;
    } {
        const boardSize = this.selectedSummary?.boardSize ?? ConfigManager.global().boardSize;
        const board = new Array<number>(boardSize * boardSize).fill(proto.GomokuPieceColor.GomokuPieceNone);
        let lastMove: { x: number; y: number } | null = null;
        for (let i = 0; i < this.cursor && i < this.actions.length; i++) {
            const act = this.actions[i];
            if (act.kind === proto.GomokuReplayActionKind.GomokuReplayMove) {
                const idx = act.y * boardSize + act.x;
                if (idx >= 0 && idx < board.length) {
                    board[idx] = act.color;
                    lastMove = { x: act.x, y: act.y };
                }
            }
        }
        return { boardSize, board, lastMove };
    }

    public static reset(): void {
        this.list = [];
        this.clearSelection();
    }
}
