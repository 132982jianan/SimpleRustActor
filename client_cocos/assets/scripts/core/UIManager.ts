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

    /** 绑定 Canvas 节点并按渲染顺序初始化四层 UI 容器 */
    public static init(canvasNode: Node): void {
        // 1. 记录 Canvas 根节点并清空旧层级缓存
        this.canvasNode = canvasNode;
        this.layers.clear();
        // 2. 依次确保 Main、Modal、Toast、Waiting 四层节点按序存在
        this.ensureLayer(UILayerNameConst.Main, UIOrderConst.MainBase);
        this.ensureLayer(UILayerNameConst.Modal, UIOrderConst.ModalBase);
        this.ensureLayer(UILayerNameConst.Toast, UIOrderConst.Toast);
        this.ensureLayer(UILayerNameConst.Waiting, UIOrderConst.Waiting);
    }

    /** 注册窗口名称与其所属层级和视图工厂的映射关系 */
    public static registerWindow(
        windowName: UIWindowName,
        layerName: string,
        factory: WindowFactory,
    ): void {
        // 1. 将窗口工厂与所属层写入注册表
        this.registrations.set(windowName, { factory, layerName });
    }

    /** 获取指定名称的 UI 层级容器节点 */
    public static getLayerNode(layerName: string): Node {
        // 1. 查找层级容器并校验节点有效性
        const layer = this.layers.get(layerName);
        if (!layer || !layer.isValid) {
            throw new Error(`UI 层级容器尚未初始化: ${layerName}`);
        }
        // 2. 返回层级容器节点
        return layer;
    }

    /** 异步打开指定窗口，将其置于同层最前并触发显示逻辑 */
    public static async showWindow(windowName: UIWindowName, args?: unknown): Promise<BaseUI> {
        // 1. 获取已缓存实例或按需异步实例化并挂载窗口
        const view = await this.getOrCreateWindow(windowName);
        // 2. 将窗口根节点调整到同层级子节点末尾以置顶显示
        const root = view.getRootNode();
        if (root && root.parent) {
            root.setSiblingIndex(root.parent.children.length - 1);
        }
        // 3. 激活窗口并透传打开参数
        view.show(args);
        return view;
    }

    /** 隐藏指定名称的已实例化窗口 */
    public static hideWindow(windowName: UIWindowName): void {
        // 1. 查找窗口实例并在存在时执行隐藏
        const view = this.instances.get(windowName);
        if (view) {
            view.hide();
        }
    }

    /** 隐藏指定层级下的全部窗口（可排除单个保留窗口） */
    public static hideLayerWindows(layerName: string, exceptWindow?: UIWindowName): void {
        // 1. 遍历所有已实例化窗口并筛选匹配层级的窗口
        for (const [name, view] of this.instances.entries()) {
            const reg = this.registrations.get(name);
            if (!reg || reg.layerName !== layerName) {
                continue;
            }
            // 2. 跳过指定保留的例外窗口，其余全部隐藏
            if (exceptWindow && name === exceptWindow) {
                continue;
            }
            view.hide();
        }
    }

    /** 隐藏当前所有已实例化的 UI 窗口 */
    public static hideAllWindows(): void {
        // 1. 遍历实例表逐一调用隐藏方法
        for (const view of this.instances.values()) {
            view.hide();
        }
    }

    /** 检查指定窗口当前是否处于可见状态 */
    public static isWindowShowing(windowName: UIWindowName): boolean {
        // 1. 查询实例并返回其显示状态判定结果
        const view = this.instances.get(windowName);
        return Boolean(view && view.isShowing());
    }

    /** 销毁全部已实例化窗口并清理缓存与并发加载记录 */
    public static disposeAll(): void {
        // 1. 逐一销毁所有窗口实例及其节点与事件监听
        for (const view of this.instances.values()) {
            view.dispose();
        }
        // 2. 清空实例表与在途加载 Promise 缓存
        this.instances.clear();
        this.loadingPromises.clear();
    }

    /** 获取或并发去重创建指定窗口的视图实例 */
    private static async getOrCreateWindow(windowName: UIWindowName): Promise<BaseUI> {
        // 1. 优先复用已缓存且根节点有效的窗口实例
        const existing = this.instances.get(windowName);
        if (existing && existing.getRootNode()?.isValid) {
            return existing;
        }
        // 2. 若同一窗口正在加载中则直接复用在途 Promise 防止重复实例化
        const inFlight = this.loadingPromises.get(windowName);
        if (inFlight) {
            return await inFlight;
        }
        // 3. 校验窗口已在注册表中登记
        const reg = this.registrations.get(windowName);
        if (!reg) {
            throw new Error(`未注册的 UI 窗口: ${windowName}`);
        }

        // 4. 启动预制体实例化、挂层与视图类装配任务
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

        // 5. 登记在途任务并在完成后无条件移除占位
        this.loadingPromises.set(windowName, task);
        try {
            return await task;
        } finally {
            this.loadingPromises.delete(windowName);
        }
    }

    /** 确保 Canvas 下存在指定名称的全屏自适应层级节点 */
    private static ensureLayer(name: string, _orderHint: number): Node {
        // 1. 校验 Canvas 节点已绑定
        if (!this.canvasNode) {
            throw new Error('UIManager 尚未绑定 Canvas 节点');
        }
        // 2. 若 Canvas 下已存在同名节点则直接复用并缓存
        const existed = this.canvasNode.getChildByName(name);
        if (existed) {
            this.layers.set(name, existed);
            return existed;
        }
        // 3. 创建新层级节点并挂载到 Canvas
        const layerNode = new Node(name);
        layerNode.layer = Layers.Enum.UI_2D;
        layerNode.setParent(this.canvasNode);

        // 4. 设置设计分辨率初始尺寸并添加四边贴合全屏 Widget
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

        // 5. 登记层级映射并返回节点
        this.layers.set(name, layerNode);
        return layerNode;
    }
}
