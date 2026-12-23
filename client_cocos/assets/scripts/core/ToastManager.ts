import { Label, Node, Sprite, UIOpacity } from 'cc';
import { NetConst } from '../constant/NetConst';
import { hexColor, ThemeColorHexConst } from '../constant/ThemeColorConst';
import { ToastKind, ToastKindConst } from '../constant/ToastKindConst';
import { UINodePathConst } from '../constant/UINodePathConst';
import { UILayerNameConst } from '../constant/UIOrderConst';
import { UIWindowConst } from '../constant/UIWindowConst';
import { ResourceLoader } from './ResourceLoader';
import { UIManager } from './UIManager';

/**
 * 全局顶部居中圆角胶囊提示条（通过 GameApp.update(dt) 驱动倒计时淡出，零 setTimeout 回调）。
 */
export class ToastManager {
    private static rootNode: Node | null = null;
    private static remainSec = 0;

    public static async show(message: string, kind: ToastKind = ToastKindConst.Info): Promise<void> {
        if (!message) {
            return;
        }
        const node = await this.ensureNode();
        const banner = node.getChildByPath(UINodePathConst.Toast.Banner);
        const labelNode = node.getChildByPath(UINodePathConst.Toast.MessageText);

        if (banner) {
            const bg = banner.getComponent(Sprite);
            if (bg) {
                bg.color = this.resolveBgColor(kind);
            }
        }
        if (labelNode) {
            const label = labelNode.getComponent(Label);
            if (label) {
                label.string = message;
                label.color = hexColor(ThemeColorHexConst.TextPrimary);
            }
        }

        const opacity = node.getComponent(UIOpacity) ?? node.addComponent(UIOpacity);
        opacity.opacity = 255;
        node.active = true;
        if (node.parent) {
            node.setSiblingIndex(node.parent.children.length - 1);
        }
        this.remainSec = NetConst.ToastDurationSec;
    }

    public static tick(dt: number): void {
        if (!this.rootNode || !this.rootNode.isValid || !this.rootNode.active) {
            return;
        }
        this.remainSec -= dt;
        if (this.remainSec <= 0) {
            this.rootNode.active = false;
            this.remainSec = 0;
            return;
        }
        if (this.remainSec < 0.4) {
            const opacity = this.rootNode.getComponent(UIOpacity);
            if (opacity) {
                opacity.opacity = Math.max(0, Math.round((this.remainSec / 0.4) * 255));
            }
        }
    }

    public static dispose(): void {
        if (this.rootNode && this.rootNode.isValid) {
            this.rootNode.destroy();
        }
        this.rootNode = null;
        this.remainSec = 0;
    }

    private static async ensureNode(): Promise<Node> {
        if (this.rootNode && this.rootNode.isValid) {
            return this.rootNode;
        }
        const node = await ResourceLoader.instantiatePrefab(UIWindowConst.ToastUI);
        node.setParent(UIManager.getLayerNode(UILayerNameConst.Toast));
        node.setPosition(0, 0, 0);
        node.active = false;
        this.rootNode = node;
        return node;
    }

    private static resolveBgColor(kind: ToastKind) {
        switch (kind) {
            case ToastKindConst.Ok:
                return hexColor(ThemeColorHexConst.ToastOkBg, 245);
            case ToastKindConst.Error:
                return hexColor(ThemeColorHexConst.ToastErrorBg, 245);
            default:
                return hexColor(ThemeColorHexConst.ToastInfoBg, 245);
        }
    }
}
