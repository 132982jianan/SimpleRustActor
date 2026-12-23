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

    public constructor(
        boardAreaNode: Node,
        pieceLayerNode: Node,
        lastMoveDotNode: Node,
        clickReceiver: BoardClickReceiver | null = null,
    ) {
        this.boardAreaNode = boardAreaNode;
        this.pieceLayerNode = pieceLayerNode;
        this.lastMoveDotNode = lastMoveDotNode;
        this.clickReceiver = clickReceiver;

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

        if (this.clickReceiver) {
            this.boardAreaNode.on(Node.EventType.TOUCH_END, this.touchHandler);
        }
    }

    public render(
        boardSize: number,
        board: readonly number[],
        lastMove: { x: number; y: number } | null,
    ): void {
        this.boardSize = Math.max(2, boardSize);
        const total = this.boardSize * this.boardSize;
        this.ensurePoolSize(total);

        const tf = this.boardAreaNode.getComponent(UITransform);
        const width = tf ? tf.contentSize.width : 560;
        const pad = width * BOARD_PADDING_RATIO;
        const span = width - pad * 2;
        const step = span / (this.boardSize - 1);
        const stoneSize = Math.round(step * 0.88);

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

    public dispose(): void {
        if (this.clickReceiver && this.boardAreaNode && this.boardAreaNode.isValid) {
            this.boardAreaNode.off(Node.EventType.TOUCH_END, this.touchHandler);
        }
    }

    private ensurePoolSize(targetCount: number): void {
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

    private touchEventToCoord(event: EventTouch): { x: number; y: number } | null {
        const tf = this.boardAreaNode.getComponent(UITransform);
        if (!tf) {
            return null;
        }
        const uiPos = event.getUILocation();
        const local = tf.convertToNodeSpaceAR(new Vec3(uiPos.x, uiPos.y, 0));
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
