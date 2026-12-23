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

    /** 显示全局顶部提示条并重置展示倒计时 */
    public static async show(message: string, kind: ToastKind = ToastKindConst.Info): Promise<void> {
        // 1. 空消息不触发展示
        if (!message) {
            return;
        }
        // 2. 懒加载并获取 Toast 根节点及内部背景与文本子节点
        const node = await this.ensureNode();
        const banner = node.getChildByPath(UINodePathConst.Toast.Banner);
        const labelNode = node.getChildByPath(UINodePathConst.Toast.MessageText);

        // 3. 按提示级别设置胶囊背景配色
        if (banner) {
            const bg = banner.getComponent(Sprite);
            if (bg) {
                bg.color = this.resolveBgColor(kind);
            }
        }
        // 4. 更新提示文案内容与主文本颜色
        if (labelNode) {
            const label = labelNode.getComponent(Label);
            if (label) {
                label.string = message;
                label.color = hexColor(ThemeColorHexConst.TextPrimary);
            }
        }

        // 5. 恢复满不透明度、置顶显示并重置停留倒计时
        const opacity = node.getComponent(UIOpacity) ?? node.addComponent(UIOpacity);
        opacity.opacity = 255;
        node.active = true;
        if (node.parent) {
            node.setSiblingIndex(node.parent.children.length - 1);
        }
        this.remainSec = NetConst.ToastDurationSec;
    }

    /** 帧驱动倒计时与尾段淡出动画，到期后自动隐藏 */
    public static tick(dt: number): void {
        // 1. 节点不存在或未处于显示态时直接跳过
        if (!this.rootNode || !this.rootNode.isValid || !this.rootNode.active) {
            return;
        }
        // 2. 扣减剩余展示秒数，归零后隐藏节点
        this.remainSec -= dt;
        if (this.remainSec <= 0) {
            this.rootNode.active = false;
            this.remainSec = 0;
            return;
        }
        // 3. 剩余不足 0.4 秒时线性衰减不透明度实现淡出
        if (this.remainSec < 0.4) {
            const opacity = this.rootNode.getComponent(UIOpacity);
            if (opacity) {
                opacity.opacity = Math.max(0, Math.round((this.remainSec / 0.4) * 255));
            }
        }
    }

    /** 销毁全局 Toast 节点并清零倒计时状态 */
    public static dispose(): void {
        // 1. 若节点有效则执行销毁
        if (this.rootNode && this.rootNode.isValid) {
            this.rootNode.destroy();
        }
        // 2. 重置节点引用与倒计时
        this.rootNode = null;
        this.remainSec = 0;
    }

    /** 懒实例化并挂载 Toast 预制体到 Toast 层容器 */
    private static async ensureNode(): Promise<Node> {
        // 1. 已存在有效实例时直接复用
        if (this.rootNode && this.rootNode.isValid) {
            return this.rootNode;
        }
        // 2. 实例化 ToastUI 预制体并挂入 Toast 层且默认隐藏
        const node = await ResourceLoader.instantiatePrefab(UIWindowConst.ToastUI);
        node.setParent(UIManager.getLayerNode(UILayerNameConst.Toast));
        node.setPosition(0, 0, 0);
        node.active = false;
        // 3. 缓存并返回根节点
        this.rootNode = node;
        return node;
    }

    /** 按提示类型解析对应的胶囊背景颜色 */
    private static resolveBgColor(kind: ToastKind) {
        // 1. 根据成功/错误/普通三态返回带透明度的主题配色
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
