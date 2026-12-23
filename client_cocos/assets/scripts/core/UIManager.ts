import { Layers, Node, UITransform, Widget } from 'cc';
import { NetConst } from '../constant/NetConst';
import { UILayerNameConst, UIOrderConst } from '../constant/UIOrderConst';
import { UIWindowName } from '../constant/UIWindowConst';
import { BaseUI } from './BaseUI';
import { ResourceLoader } from './ResourceLoader';

type WindowFactory = () => BaseUI;

interface WindowRegistration {
    factory: WindowFactory;
    layerName: string;
}

/**
 * 全局窗口管理器（纯 async / await，零回调）：
 * 在 Canvas 下按 Main / Modal / Toast / Waiting 四层隔离渲染顺序，
 * 负责实例化零脚本 Prefab 并装配对应的 TypeScript 视图类。
 */
export class UIManager {
    private static canvasNode: Node | null = null;
    private static readonly layers = new Map<string, Node>();
    private static readonly registrations = new Map<UIWindowName, WindowRegistration>();
    private static readonly instances = new Map<UIWindowName, BaseUI>();
    private static readonly loadingPromises = new Map<UIWindowName, Promise<BaseUI>>();

    public static init(canvasNode: Node): void {
        this.canvasNode = canvasNode;
        this.layers.clear();
        this.ensureLayer(UILayerNameConst.Main, UIOrderConst.MainBase);
        this.ensureLayer(UILayerNameConst.Modal, UIOrderConst.ModalBase);
        this.ensureLayer(UILayerNameConst.Toast, UIOrderConst.Toast);
        this.ensureLayer(UILayerNameConst.Waiting, UIOrderConst.Waiting);
    }

    public static registerWindow(
        windowName: UIWindowName,
        layerName: string,
        factory: WindowFactory,
    ): void {
        this.registrations.set(windowName, { factory, layerName });
    }

    public static getLayerNode(layerName: string): Node {
        const layer = this.layers.get(layerName);
        if (!layer || !layer.isValid) {
            throw new Error(`UI 层级容器尚未初始化: ${layerName}`);
        }
        return layer;
    }

    public static async showWindow(windowName: UIWindowName, args?: unknown): Promise<BaseUI> {
        const view = await this.getOrCreateWindow(windowName);
        const root = view.getRootNode();
        if (root && root.parent) {
            root.setSiblingIndex(root.parent.children.length - 1);
        }
        view.show(args);
        return view;
    }

    public static hideWindow(windowName: UIWindowName): void {
        const view = this.instances.get(windowName);
        if (view) {
            view.hide();
        }
    }

    public static hideLayerWindows(layerName: string, exceptWindow?: UIWindowName): void {
        for (const [name, view] of this.instances.entries()) {
            const reg = this.registrations.get(name);
            if (!reg || reg.layerName !== layerName) {
                continue;
            }
            if (exceptWindow && name === exceptWindow) {
                continue;
            }
            view.hide();
        }
    }

    public static hideAllWindows(): void {
        for (const view of this.instances.values()) {
            view.hide();
        }
    }

    public static isWindowShowing(windowName: UIWindowName): boolean {
        const view = this.instances.get(windowName);
        return Boolean(view && view.isShowing());
    }

    public static disposeAll(): void {
        for (const view of this.instances.values()) {
            view.dispose();
        }
        this.instances.clear();
        this.loadingPromises.clear();
    }

    private static async getOrCreateWindow(windowName: UIWindowName): Promise<BaseUI> {
        const existing = this.instances.get(windowName);
        if (existing && existing.getRootNode()?.isValid) {
            return existing;
        }
        const inFlight = this.loadingPromises.get(windowName);
        if (inFlight) {
            return await inFlight;
        }
        const reg = this.registrations.get(windowName);
        if (!reg) {
            throw new Error(`未注册的 UI 窗口: ${windowName}`);
        }

        const task = (async (): Promise<BaseUI> => {
            const node = await ResourceLoader.instantiatePrefab(windowName);
            const parentLayer = this.getLayerNode(reg.layerName);
            node.setParent(parentLayer);
            node.setPosition(0, 0, 0);
            const view = reg.factory();
            view.mount(node);
            this.instances.set(windowName, view);
            return view;
        })();

        this.loadingPromises.set(windowName, task);
        try {
            return await task;
        } finally {
            this.loadingPromises.delete(windowName);
        }
    }

    private static ensureLayer(name: string, _orderHint: number): Node {
        if (!this.canvasNode) {
            throw new Error('UIManager 尚未绑定 Canvas 节点');
        }
        const existed = this.canvasNode.getChildByName(name);
        if (existed) {
            this.layers.set(name, existed);
            return existed;
        }
        const layerNode = new Node(name);
        layerNode.layer = Layers.Enum.UI_2D;
        layerNode.setParent(this.canvasNode);

        const tf = layerNode.addComponent(UITransform);
        tf.setContentSize(NetConst.DesignWidth, NetConst.DesignHeight);

        const widget = layerNode.addComponent(Widget);
        widget.isAlignTop = true;
        widget.isAlignBottom = true;
        widget.isAlignLeft = true;
        widget.isAlignRight = true;
        widget.top = 0;
        widget.bottom = 0;
        widget.left = 0;
        widget.right = 0;
        widget.alignMode = Widget.AlignMode.ON_WINDOW_RESIZE;

        this.layers.set(name, layerNode);
        return layerNode;
    }
}
