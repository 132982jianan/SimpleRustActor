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

    /** 显示全局加载遮罩并更新提示文案 */
    public static async show(message = '加载中...'): Promise<void> {
        // 1. 懒加载并获取加载遮罩根节点
        const node = await this.ensureNode();
        // 2. 更新遮罩中央的加载状态文案
        const labelNode = node.getChildByPath(UINodePathConst.Waiting.MessageText);
        if (labelNode) {
            const label = labelNode.getComponent(Label);
            if (label) {
                label.string = message;
            }
        }
        // 3. 激活遮罩节点并置顶到 Waiting 层末尾
        node.active = true;
        if (node.parent) {
            node.setSiblingIndex(node.parent.children.length - 1);
        }
    }

    /** 隐藏全局加载遮罩 */
    public static hide(): void {
        // 1. 若遮罩节点有效则关闭其激活态
        if (this.rootNode && this.rootNode.isValid) {
            this.rootNode.active = false;
        }
    }

    /** 销毁全局加载遮罩节点并清空引用 */
    public static dispose(): void {
        // 1. 销毁有效的遮罩节点并重置缓存引用
        if (this.rootNode && this.rootNode.isValid) {
            this.rootNode.destroy();
        }
        this.rootNode = null;
    }

    /** 懒实例化并挂载 WaitingUI 预制体到 Waiting 层容器 */
    private static async ensureNode(): Promise<Node> {
        // 1. 已有有效节点时直接复用返回
        if (this.rootNode && this.rootNode.isValid) {
            return this.rootNode;
        }
        // 2. 实例化 WaitingUI 预制体并挂入 Waiting 层且默认隐藏
        const node = await ResourceLoader.instantiatePrefab(UIWindowConst.WaitingUI);
        node.setParent(UIManager.getLayerNode(UILayerNameConst.Waiting));
        node.setPosition(0, 0, 0);
        node.active = false;
        // 3. 缓存并返回根节点
        this.rootNode = node;
        return node;
    }
}
