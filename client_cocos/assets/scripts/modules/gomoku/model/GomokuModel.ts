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

    /** 进房前初始化指定房间号与空棋盘默认状态 */
    public static prepareEnterRoom(roomId: number): void {
        // 1. 按全局配置初始化空棋盘数组与房间号
        const size = ConfigManager.global().boardSize;
        this.roomId = roomId;
        this.boardSize = size;
        this.board = new Array<number>(size * size).fill(proto.GomokuPieceColor.GomokuPieceNone);
        // 2. 重置座位、回合、末手、求和及结算信息
        this.seats = [];
        this.currentTurn = proto.GomokuPieceColor.GomokuPieceBlack;
        this.lastMove = null;
        this.totalSteps = 0;
        this.finished = false;
        this.pendingDrawOfferBy = 0;
        this.incomingDrawFrom = null;
        this.gameOver = null;
    }

    /** 应用服务端下发的完整房间快照并恢复对局状态 */
    public static applySnapshot(snap: proto.GomokuRoomSnapshotPush): void {
        // 1. 解析房间号与棋盘一维数组，推导棋盘边长并做越界兜底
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

        // 2. 映射双方入座玩家视图列表
        this.seats = (snap.players ?? []).map((p) => ({
            playerId: ProtoCodec.toSafeNumber(p.brief?.playerId),
            nickname: p.brief?.nickname || NetConst.DefaultNicknameFallback,
            score: p.brief?.score ?? globalCfg.initScore,
            beans: ProtoCodec.toSafeNumber(p.brief?.beans),
            color: p.color ?? proto.GomokuPieceColor.GomokuPieceNone,
            online: p.online ?? true,
        }));

        // 3. 同步当前回合、最后一手、总步数、终局标志与求和发起人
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

        // 4. 若当前存在对手发起的待回应求和请求，则组装弹窗所需的对手信息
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

    /** 将单步落子推送应用到棋盘并推进下一回合 */
    public static applyMove(push: proto.GomokuMovePush): void {
        // 1. 将新落子写入棋盘对应格子并更新末手与总手数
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
        // 2. 更新下一执子方并清除上一轮未决求和状态
        this.currentTurn = push.nextTurn ?? proto.GomokuPieceColor.GomokuPieceNone;
        this.pendingDrawOfferBy = 0;
        this.incomingDrawFrom = null;
    }

    /** 记录当前待回应求和请求的发起玩家 ID */
    public static setPendingDrawOfferBy(playerId: number): void {
        // 1. 写入求和发起人 ID
        this.pendingDrawOfferBy = playerId;
    }

    /** 记录收到的对手求和请求信息 */
    public static setIncomingDrawOffer(playerId: number, nickname: string): void {
        // 1. 同步待回应发起人与对手展示昵称
        this.pendingDrawOfferBy = playerId;
        this.incomingDrawFrom = {
            playerId,
            nickname: nickname || NetConst.DefaultOpponentFallback,
        };
    }

    /** 清空所有进行中的求和状态 */
    public static clearDrawOffer(): void {
        // 1. 复位求和发起人 ID 与对手求和详情
        this.pendingDrawOfferBy = 0;
        this.incomingDrawFrom = null;
    }

    /** 更新房间内指定玩家的在线状态 */
    public static updateSeatOnline(playerId: number, online: boolean): void {
        // 1. 不可变更新匹配玩家的在线标志
        this.seats = this.seats.map((seat) => (seat.playerId === playerId ? { ...seat, online } : seat));
    }

    /** 应用对局终局结算推送并标记房间已结束 */
    public static applyGameOver(push: proto.GomokuGameOverPush): void {
        // 1. 标记已终局并清空待处理求和
        const initScore = ConfigManager.global().initScore;
        this.finished = true;
        this.pendingDrawOfferBy = 0;
        this.incomingDrawFrom = null;
        // 2. 解析胜负方、终局原因与双方积分金豆结算明细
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

    /** 清空全部房间状态数据 */
    public static clearRoom(): void {
        // 1. 重置房间标识、棋盘数组、座位、求和与终局缓存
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

    /** 获取当前房间号 */
    public static getRoomId(): number {
        // 1. 返回房间 ID
        return this.roomId;
    }

    /** 获取当前棋盘边长 */
    public static getBoardSize(): number {
        // 1. 返回棋盘边长（如 15）
        return this.boardSize;
    }

    /** 获取只读的一维棋盘数组 */
    public static getBoard(): readonly number[] {
        // 1. 返回棋盘格子颜色数组
        return this.board;
    }

    /** 获取只读的房间座位列表 */
    public static getSeats(): readonly RoomSeatView[] {
        // 1. 返回双方入座信息列表
        return this.seats;
    }

    /** 按执子颜色查找对应的座位信息 */
    public static getSeatByColor(color: number): RoomSeatView | undefined {
        // 1. 在座位列表中匹配指定棋子颜色的玩家
        return this.seats.find((s) => s.color === color);
    }

    /** 获取当前轮到落子的棋子颜色 */
    public static getCurrentTurn(): number {
        // 1. 返回当前回合颜色
        return this.currentTurn;
    }

    /** 获取最后一手落子记录 */
    public static getLastMove(): LastMoveView | null {
        // 1. 返回最近一手落子信息或 null
        return this.lastMove;
    }

    /** 获取本局已下总手数 */
    public static getTotalSteps(): number {
        // 1. 返回总步数
        return this.totalSteps;
    }

    /** 查询本局是否已结束 */
    public static isFinished(): boolean {
        // 1. 返回终局状态标志
        return this.finished;
    }

    /** 获取当前待回应求和的发起玩家 ID */
    public static getPendingDrawOfferBy(): number {
        // 1. 返回发起人 ID（0 表示无待回应求和）
        return this.pendingDrawOfferBy;
    }

    /** 获取待我方处理的对手求和信息 */
    public static getIncomingDrawFrom(): IncomingDrawOfferView | null {
        // 1. 返回收到求和的对手详情或 null
        return this.incomingDrawFrom;
    }

    /** 获取终局结算详情 */
    public static getGameOver(): GameOverView | null {
        // 1. 返回结算视图对象或 null
        return this.gameOver;
    }

    /** 查询当前登录玩家在本房间的执子颜色 */
    public static getMyColor(): number {
        // 1. 读取当前玩家 ID 并在座位列表中匹配己方执子颜色
        const me = PlayerModel.getPlayer();
        if (!me) {
            return proto.GomokuPieceColor.GomokuPieceNone;
        }
        return this.seats.find((s) => s.playerId === me.playerId)?.color ?? proto.GomokuPieceColor.GomokuPieceNone;
    }

    /** 判断当前是否轮到自己落子 */
    public static isMyTurn(): boolean {
        // 1. 仅在对局未结束且当前回合等于己方颜色时返回 true
        const myColor = this.getMyColor();
        return !this.finished && myColor !== proto.GomokuPieceColor.GomokuPieceNone && this.currentTurn === myColor;
    }

    /** 查询棋盘指定坐标格子的棋子颜色 */
    public static getCell(x: number, y: number): number {
        // 1. 越界坐标统一返回空子
        if (x < 0 || y < 0 || x >= this.boardSize || y >= this.boardSize) {
            return proto.GomokuPieceColor.GomokuPieceNone;
        }
        // 2. 按行主序读取一维棋盘数组中的棋子颜色
        return this.board[y * this.boardSize + x] ?? proto.GomokuPieceColor.GomokuPieceNone;
    }
}
