import { ConfigManager } from '../../../config/ConfigManager';
import { NetConst } from '../../../constant/NetConst';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { PlayerModel } from '../../player/model/PlayerModel';

export interface RoomSeatView {
    playerId: number;
    nickname: string;
    score: number;
    beans: number;
    color: number;
    online: boolean;
}

export interface LastMoveView {
    step: number;
    x: number;
    y: number;
    color: number;
}

export interface IncomingDrawOfferView {
    playerId: number;
    nickname: string;
}

export interface GameOverDetailView {
    playerId: number;
    nickname: string;
    color: number;
    beansDelta: number;
    newBeans: number;
    scoreDelta: number;
    newScore: number;
}

export interface GameOverView {
    roomId: number;
    winnerColor: number;
    winnerPlayerId: number;
    reason: number;
    details: GameOverDetailView[];
}

/**
 * 五子棋房间全量对局状态模型。
 */
export class GomokuModel {
    private static roomId = 0;
    private static boardSize = 15;
    private static board: number[] = [];
    private static seats: RoomSeatView[] = [];
    private static currentTurn: number = proto.GomokuPieceColor.GomokuPieceBlack;
    private static lastMove: LastMoveView | null = null;
    private static totalSteps = 0;
    private static finished = false;
    private static pendingDrawOfferBy = 0;
    private static incomingDrawFrom: IncomingDrawOfferView | null = null;
    private static gameOver: GameOverView | null = null;

    public static prepareEnterRoom(roomId: number): void {
        const size = ConfigManager.global().boardSize;
        this.roomId = roomId;
        this.boardSize = size;
        this.board = new Array<number>(size * size).fill(proto.GomokuPieceColor.GomokuPieceNone);
        this.seats = [];
        this.currentTurn = proto.GomokuPieceColor.GomokuPieceBlack;
        this.lastMove = null;
        this.totalSteps = 0;
        this.finished = false;
        this.pendingDrawOfferBy = 0;
        this.incomingDrawFrom = null;
        this.gameOver = null;
    }

    public static applySnapshot(snap: proto.GomokuRoomSnapshotPush): void {
        const globalCfg = ConfigManager.global();
        this.roomId = ProtoCodec.toSafeNumber(snap.roomId);
        this.board = Array.from(snap.board ?? []);
        const inferredSize = Math.round(Math.sqrt(this.board.length));
        this.boardSize = inferredSize > 0 ? inferredSize : globalCfg.boardSize;
        if (this.board.length < this.boardSize * this.boardSize) {
            this.board = new Array<number>(this.boardSize * this.boardSize).fill(
                proto.GomokuPieceColor.GomokuPieceNone,
            );
        }

        this.seats = (snap.players ?? []).map((p) => ({
            playerId: ProtoCodec.toSafeNumber(p.brief?.playerId),
            nickname: p.brief?.nickname || NetConst.DefaultNicknameFallback,
            score: p.brief?.score ?? globalCfg.initScore,
            beans: ProtoCodec.toSafeNumber(p.brief?.beans),
            color: p.color ?? proto.GomokuPieceColor.GomokuPieceNone,
            online: p.online ?? true,
        }));

        this.currentTurn = snap.currentTurn ?? proto.GomokuPieceColor.GomokuPieceBlack;
        this.lastMove = snap.lastMove
            ? {
                step: snap.lastMove.step ?? 0,
                x: snap.lastMove.x ?? 0,
                y: snap.lastMove.y ?? 0,
                color: snap.lastMove.color ?? proto.GomokuPieceColor.GomokuPieceNone,
            }
            : null;
        this.totalSteps = snap.totalSteps ?? 0;
        this.finished = Boolean(snap.finished);
        this.pendingDrawOfferBy = ProtoCodec.toSafeNumber(snap.pendingDrawOfferBy);

        const me = PlayerModel.getPlayer();
        if (this.pendingDrawOfferBy > 0 && me && this.pendingDrawOfferBy !== me.playerId) {
            const opp = this.seats.find((s) => s.playerId === this.pendingDrawOfferBy);
            this.incomingDrawFrom = {
                playerId: this.pendingDrawOfferBy,
                nickname: opp?.nickname || NetConst.DefaultOpponentFallback,
            };
        } else {
            this.incomingDrawFrom = null;
        }
    }

    public static applyMove(push: proto.GomokuMovePush): void {
        if (push.move) {
            const x = push.move.x ?? 0;
            const y = push.move.y ?? 0;
            const color = push.move.color ?? proto.GomokuPieceColor.GomokuPieceNone;
            const idx = y * this.boardSize + x;
            if (idx >= 0 && idx < this.board.length) {
                this.board[idx] = color;
            }
            this.lastMove = {
                step: push.move.step ?? this.totalSteps + 1,
                x,
                y,
                color,
            };
            this.totalSteps = push.move.step ?? this.totalSteps + 1;
        }
        this.currentTurn = push.nextTurn ?? proto.GomokuPieceColor.GomokuPieceNone;
        this.pendingDrawOfferBy = 0;
        this.incomingDrawFrom = null;
    }

    public static setPendingDrawOfferBy(playerId: number): void {
        this.pendingDrawOfferBy = playerId;
    }

    public static setIncomingDrawOffer(playerId: number, nickname: string): void {
        this.pendingDrawOfferBy = playerId;
        this.incomingDrawFrom = {
            playerId,
            nickname: nickname || NetConst.DefaultOpponentFallback,
        };
    }

    public static clearDrawOffer(): void {
        this.pendingDrawOfferBy = 0;
        this.incomingDrawFrom = null;
    }

    public static updateSeatOnline(playerId: number, online: boolean): void {
        this.seats = this.seats.map((seat) => (seat.playerId === playerId ? { ...seat, online } : seat));
    }

    public static applyGameOver(push: proto.GomokuGameOverPush): void {
        const initScore = ConfigManager.global().initScore;
        this.finished = true;
        this.pendingDrawOfferBy = 0;
        this.incomingDrawFrom = null;
        this.gameOver = {
            roomId: ProtoCodec.toSafeNumber(push.roomId),
            winnerColor: push.winnerColor ?? proto.GomokuPieceColor.GomokuPieceNone,
            winnerPlayerId: ProtoCodec.toSafeNumber(push.winnerPlayerId),
            reason: push.reason ?? proto.GomokuGameOverReason.GomokuGameOverNone,
            details: (push.details ?? []).map((d) => ({
                playerId: ProtoCodec.toSafeNumber(d.playerId),
                nickname: d.nickname || NetConst.DefaultNicknameFallback,
                color: d.color ?? proto.GomokuPieceColor.GomokuPieceNone,
                beansDelta: ProtoCodec.toSafeNumber(d.beansDelta),
                newBeans: ProtoCodec.toSafeNumber(d.newBeans),
                scoreDelta: d.scoreDelta ?? 0,
                newScore: d.newScore ?? initScore,
            })),
        };
    }

    public static clearRoom(): void {
        this.roomId = 0;
        this.finished = false;
        this.pendingDrawOfferBy = 0;
        this.incomingDrawFrom = null;
        this.gameOver = null;
        this.seats = [];
        this.lastMove = null;
        this.totalSteps = 0;
        this.board = [];
    }

    public static getRoomId(): number {
        return this.roomId;
    }

    public static getBoardSize(): number {
        return this.boardSize;
    }

    public static getBoard(): readonly number[] {
        return this.board;
    }

    public static getSeats(): readonly RoomSeatView[] {
        return this.seats;
    }

    public static getSeatByColor(color: number): RoomSeatView | undefined {
        return this.seats.find((s) => s.color === color);
    }

    public static getCurrentTurn(): number {
        return this.currentTurn;
    }

    public static getLastMove(): LastMoveView | null {
        return this.lastMove;
    }

    public static getTotalSteps(): number {
        return this.totalSteps;
    }

    public static isFinished(): boolean {
        return this.finished;
    }

    public static getPendingDrawOfferBy(): number {
        return this.pendingDrawOfferBy;
    }

    public static getIncomingDrawFrom(): IncomingDrawOfferView | null {
        return this.incomingDrawFrom;
    }

    public static getGameOver(): GameOverView | null {
        return this.gameOver;
    }

    public static getMyColor(): number {
        const me = PlayerModel.getPlayer();
        if (!me) {
            return proto.GomokuPieceColor.GomokuPieceNone;
        }
        return this.seats.find((s) => s.playerId === me.playerId)?.color ?? proto.GomokuPieceColor.GomokuPieceNone;
    }

    public static isMyTurn(): boolean {
        const myColor = this.getMyColor();
        return !this.finished && myColor !== proto.GomokuPieceColor.GomokuPieceNone && this.currentTurn === myColor;
    }

    public static getCell(x: number, y: number): number {
        if (x < 0 || y < 0 || x >= this.boardSize || y >= this.boardSize) {
            return proto.GomokuPieceColor.GomokuPieceNone;
        }
        return this.board[y * this.boardSize + x] ?? proto.GomokuPieceColor.GomokuPieceNone;
    }
}
