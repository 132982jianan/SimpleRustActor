import { Label, Node } from 'cc';
import { UINodePathConst } from '../constant/UINodePathConst';
import { UILayerNameConst } from '../constant/UIOrderConst';
import { UIWindowConst } from '../constant/UIWindowConst';
import { ResourceLoader } from './ResourceLoader';
import { UIManager } from './UIManager';

/**
 * 全局防穿透加载遮罩（纯 async / await）。
 */
export class WaitingManager {
    private static rootNode: Node | null = null;

    public static async show(message = '加载中...'): Promise<void> {
        const node = await this.ensureNode();
        const labelNode = node.getChildByPath(UINodePathConst.Waiting.MessageText);
        if (labelNode) {
            const label = labelNode.getComponent(Label);
            if (label) {
                label.string = message;
            }
        }
        node.active = true;
        if (node.parent) {
            node.setSiblingIndex(node.parent.children.length - 1);
        }
    }

    public static hide(): void {
        if (this.rootNode && this.rootNode.isValid) {
            this.rootNode.active = false;
        }
    }

    public static dispose(): void {
        if (this.rootNode && this.rootNode.isValid) {
            this.rootNode.destroy();
        }
        this.rootNode = null;
    }

    private static async ensureNode(): Promise<Node> {
        if (this.rootNode && this.rootNode.isValid) {
            return this.rootNode;
        }
        const node = await ResourceLoader.instantiatePrefab(UIWindowConst.WaitingUI);
        node.setParent(UIManager.getLayerNode(UILayerNameConst.Waiting));
        node.setPosition(0, 0, 0);
        node.active = false;
        this.rootNode = node;
        return node;
    }
}
