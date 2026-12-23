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

    /** 解析并缓存服务端返回的历史棋谱摘要列表 */
    public static applyList(games?: proto.IGomokuReplaySummary[] | null): void {
        // 1. 读取全局默认棋盘尺寸作为兜底值
        const defaultBoardSize = ConfigManager.global().boardSize;
        // 2. 将协议摘要列表映射为标准视图模型数组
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

    /** 绑定选中棋谱的动作列表并将播放游标复位到起点 */
    public static applyActions(replayId: number, rawActions?: proto.IGomokuReplayAction[] | null): void {
        // 1. 匹配选中棋谱摘要并解析步序动作数组
        this.selectedSummary = this.list.find((item) => item.replayId === replayId) ?? null;
        this.actions = (rawActions ?? []).map((a) => ({
            kind: a.kind ?? proto.GomokuReplayActionKind.GomokuReplayUnknown,
            color: a.color ?? proto.GomokuPieceColor.GomokuPieceNone,
            x: a.x ?? 0,
            y: a.y ?? 0,
        }));
        // 2. 复位游标为 0 且停止自动播放
        this.cursor = 0;
        this.playing = false;
    }

    /** 清空当前选中的棋谱与回放进度 */
    public static clearSelection(): void {
        // 1. 置空选中摘要、动作序列并归零播放状态
        this.selectedSummary = null;
        this.actions = [];
        this.cursor = 0;
        this.playing = false;
    }

    /** 设置当前回放游标并在抵达末步时自动停止播放 */
    public static setCursor(step: number): void {
        // 1. 将游标钳制在合法步数范围内，若已达末尾则停止自动播放
        this.cursor = Math.max(0, Math.min(this.actions.length, step));
        if (this.cursor >= this.actions.length) {
            this.playing = false;
        }
    }

    /** 设置自动播放状态（若已在末尾则自动从头重播） */
    public static setPlaying(playing: boolean): void {
        // 1. 从末尾重新开始播放时自动将游标归零
        if (playing && this.cursor >= this.actions.length) {
            this.cursor = 0;
        }
        // 2. 仅在存在可播放步序时允许开启播放态
        this.playing = playing && this.actions.length > 0;
    }

    /** 获取只读的历史棋谱摘要列表 */
    public static getList(): readonly ReplaySummaryView[] {
        // 1. 返回棋谱列表
        return this.list;
    }

    /** 获取当前选中的棋谱摘要 */
    public static getSelectedSummary(): ReplaySummaryView | null {
        // 1. 返回选中棋谱摘要或 null
        return this.selectedSummary;
    }

    /** 获取当前棋谱的只读动作序列 */
    public static getActions(): readonly ReplayActionView[] {
        // 1. 返回步序动作数组
        return this.actions;
    }

    /** 获取当前复盘步进游标 */
    public static getCursor(): number {
        // 1. 返回当前步数索引
        return this.cursor;
    }

    /** 查询当前是否正在自动播放 */
    public static isPlaying(): boolean {
        // 1. 返回自动播放标志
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
        // 1. 按当前棋谱尺寸初始化空棋盘与末手坐标
        const boardSize = this.selectedSummary?.boardSize ?? ConfigManager.global().boardSize;
        const board = new Array<number>(boardSize * boardSize).fill(proto.GomokuPieceColor.GomokuPieceNone);
        let lastMove: { x: number; y: number } | null = null;
        // 2. 顺序重放前 cursor 步中的落子事件并记录最后一手位置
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
        // 3. 返回重建后的棋盘状态供棋盘组件渲染
        return { boardSize, board, lastMove };
    }

    /** 重置全部棋谱列表与当前选中回放状态 */
    public static reset(): void {
        // 1. 清空列表并复用清空选中态逻辑
        this.list = [];
        this.clearSelection();
    }
}
