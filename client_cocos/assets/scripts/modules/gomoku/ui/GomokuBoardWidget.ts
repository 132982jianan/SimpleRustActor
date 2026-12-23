import { EventTouch, Layers, Node, Sprite, UITransform, Vec3 } from 'cc';
import { ResPathConst } from '../../../constant/ResPathConst';
import { ResourceLoader } from '../../../core/ResourceLoader';
import { proto } from '../../../proto/game_proto';

export interface BoardClickReceiver {
    onBoardCellClick(x: number, y: number): void | Promise<void>;
}

const BOARD_PADDING_RATIO = 0.05;

/**
 * 可复用的 15×15 五子棋棋盘组件封装（纯 TypeScript 控制器，不作为自定义 Component 挂载在 Prefab 上）：
 * 供 GomokuRoomUI 实时对弈与 ReplayModalUI 棋谱回放共用。
 */
export class GomokuBoardWidget {
    private readonly boardAreaNode: Node;
    private readonly pieceLayerNode: Node;
    private readonly lastMoveDotNode: Node;
    private readonly clickReceiver: BoardClickReceiver | null;
    private readonly pieceNodes: Node[] = [];
    private boardSize = 15;
    private readonly touchHandler: (event: EventTouch) => void;

    /** 构造棋盘组件封装并按需绑定触摸落子监听 */
    public constructor(
        boardAreaNode: Node,
        pieceLayerNode: Node,
        lastMoveDotNode: Node,
        clickReceiver: BoardClickReceiver | null = null,
    ) {
        // 1. 保存棋盘容器、棋子层、末手标记点与点击回调接收者引用
        this.boardAreaNode = boardAreaNode;
        this.pieceLayerNode = pieceLayerNode;
        this.lastMoveDotNode = lastMoveDotNode;
        this.clickReceiver = clickReceiver;

        // 2. 构造触摸事件回调：将屏幕坐标换算为棋盘格坐标并通知接收者
        this.touchHandler = (event: EventTouch): void => {
            if (!this.clickReceiver) {
                return;
            }
            const coord = this.touchEventToCoord(event);
            if (!coord) {
                return;
            }
            const ret = this.clickReceiver.onBoardCellClick(coord.x, coord.y);
            if (ret && typeof (ret as Promise<void>).catch === 'function') {
                void (ret as Promise<void>).catch((err: unknown) => {
                    console.error('[GomokuBoardWidget] 处理棋盘点击异常:', err);
                });
            }
        };

        // 3. 仅在交互模式下向棋盘区域注册触摸结束事件
        if (this.clickReceiver) {
            this.boardAreaNode.on(Node.EventType.TOUCH_END, this.touchHandler);
        }
    }

    /** 根据当前棋盘数组与末手坐标全量刷新棋子与红点标记 */
    public render(
        boardSize: number,
        board: readonly number[],
        lastMove: { x: number; y: number } | null,
    ): void {
        // 1. 扩容节点池并计算棋盘内边距、步长与棋子尺寸
        this.boardSize = Math.max(2, boardSize);
        const total = this.boardSize * this.boardSize;
        this.ensurePoolSize(total);

        const tf = this.boardAreaNode.getComponent(UITransform);
        const width = tf ? tf.contentSize.width : 560;
        const pad = width * BOARD_PADDING_RATIO;
        const span = width - pad * 2;
        const step = span / (this.boardSize - 1);
        const stoneSize = Math.round(step * 0.88);

        // 2. 读取黑白棋子缓存贴图并逐格更新节点显隐、位置与尺寸
        const blackFrame = ResourceLoader.getCachedSpriteFrame(ResPathConst.SpriteStoneBlack);
        const whiteFrame = ResourceLoader.getCachedSpriteFrame(ResPathConst.SpriteStoneWhite);

        for (let i = 0; i < this.pieceNodes.length; i++) {
            const node = this.pieceNodes[i];
            if (i >= total) {
                node.active = false;
                continue;
            }
            const color = board[i] ?? proto.GomokuPieceColor.GomokuPieceNone;
            if (color === proto.GomokuPieceColor.GomokuPieceNone) {
                node.active = false;
                continue;
            }
            const x = i % this.boardSize;
            const y = Math.floor(i / this.boardSize);
            const posX = -span / 2 + x * step;
            const posY = span / 2 - y * step;

            node.active = true;
            node.setPosition(posX, posY, 0);
            const sp = node.getComponent(Sprite);
            if (sp) {
                sp.sizeMode = Sprite.SizeMode.CUSTOM;
                sp.spriteFrame = color === proto.GomokuPieceColor.GomokuPieceBlack
                    ? blackFrame
                    : whiteFrame;
            }
            const pieceTf = node.getComponent(UITransform);
            if (pieceTf) {
                pieceTf.setContentSize(stoneSize, stoneSize);
            }
        }

        // 3. 更新最后一手高亮标记点位置并将其置顶，无有效末手时隐藏
        if (lastMove && lastMove.x >= 0 && lastMove.x < this.boardSize && lastMove.y >= 0 && lastMove.y < this.boardSize) {
            const dotX = -span / 2 + lastMove.x * step;
            const dotY = span / 2 - lastMove.y * step;
            this.lastMoveDotNode.active = true;
            this.lastMoveDotNode.setPosition(dotX, dotY, 0);
            this.lastMoveDotNode.setSiblingIndex(this.boardAreaNode.children.length - 1);
        } else {
            this.lastMoveDotNode.active = false;
        }
    }

    /** 释放棋盘触摸事件监听 */
    public dispose(): void {
        // 1. 存在点击接收者且节点有效时注销触摸监听
        if (this.clickReceiver && this.boardAreaNode && this.boardAreaNode.isValid) {
            this.boardAreaNode.off(Node.EventType.TOUCH_END, this.touchHandler);
        }
    }

    /** 按需扩容可复用的棋子精灵节点池 */
    private ensurePoolSize(targetCount: number): void {
        // 1. 循环创建并隐藏不足数量的棋子节点，挂入棋子层容器
        while (this.pieceNodes.length < targetCount) {
            const node = new Node(`Stone_${this.pieceNodes.length}`);
            node.layer = Layers.Enum.UI_2D;
            node.setParent(this.pieceLayerNode);
            node.addComponent(UITransform);
            const sp = node.addComponent(Sprite);
            sp.type = Sprite.Type.SIMPLE;
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            node.active = false;
            this.pieceNodes.push(node);
        }
    }

    /** 将触摸事件 UI 坐标换算为最近的合法棋盘交叉点索引 */
    private touchEventToCoord(event: EventTouch): { x: number; y: number } | null {
        // 1. 将屏幕 UI 触摸点转换到棋盘节点局部坐标系
        const tf = this.boardAreaNode.getComponent(UITransform);
        if (!tf) {
            return null;
        }
        const uiPos = event.getUILocation();
        const local = tf.convertToNodeSpaceAR(new Vec3(uiPos.x, uiPos.y, 0));
        // 2. 按网格间距四舍五入计算交叉点坐标并校验是否越界
        const width = tf.contentSize.width;
        const pad = width * BOARD_PADDING_RATIO;
        const span = width - pad * 2;
        const step = span / (this.boardSize - 1);

        const gx = Math.round((local.x + span / 2) / step);
        const gy = Math.round((span / 2 - local.y) / step);
        if (gx < 0 || gy < 0 || gx >= this.boardSize || gy >= this.boardSize) {
            return null;
        }
        return { x: gx, y: gy };
    }
}
