import { Button, Component, Constructor, EditBox, Label, Node, ScrollView, Sprite } from 'cc';
import { EventName } from '../constant/EventConst';
import { ToastKindConst } from '../constant/ToastKindConst';
import { EventBus, EventHandler } from './EventBus';
import { FormatUtil } from './FormatUtil';
import { ToastManager } from './ToastManager';

type CocosComponentCtor<T extends Component> = Constructor<T>;

interface BoundNodeListener {
    node: Node;
    eventType: string;
    handler: () => void;
}

/**
 * 所有无脚本 Prefab 视图控制器的统一基类：
 * 1. Prefab 本身不挂任何自定义脚本，由 UIManager 实例化后把根节点注入本类；
 * 2. 通过 UINodePathConst 语义路径查找内置组件；
 * 3. 通过 addEvent(EventConst.XxxEvent, this.onXxx) 一对一绑定领域事件，销毁时自动按 target 一键注销。
 */
export abstract class BaseUI {
    public readonly windowName: string;
    protected rootNode: Node | null = null;
    private readonly nodeListeners: BoundNodeListener[] = [];
    private active = false;

    /** 构造函数：记录当前视图对应的窗口名称 */
    protected constructor(windowName: string) {
        // 1. 保存窗口唯一名称
        this.windowName = windowName;
    }

    /** 挂载实例化后的预制体根节点并触发子类初始化 */
    public mount(rootNode: Node): void {
        // 1. 绑定窗口根节点引用
        this.rootNode = rootNode;
        // 2. 调用子类初始化钩子完成节点查找与事件绑定
        this.onInit();
    }

    /** 显示窗口节点并通知子类刷新界面状态 */
    public show(args?: unknown): void {
        // 1. 根节点缺失或已失效时直接返回
        if (!this.rootNode || !this.rootNode.isValid) {
            return;
        }
        // 2. 激活节点并更新当前显示标记
        this.rootNode.active = true;
        this.active = true;
        // 3. 触发子类显示回调并透传打开参数
        this.onShow(args);
    }

    /** 隐藏窗口节点并通知子类执行收尾清理 */
    public hide(): void {
        // 1. 当前未处于显示态时跳过重复隐藏
        if (!this.active) {
            return;
        }
        // 2. 清除显示标记并调用子类隐藏钩子
        this.active = false;
        this.onHide();
        // 3. 若根节点仍有效则关闭其激活状态
        if (this.rootNode && this.rootNode.isValid) {
            this.rootNode.active = false;
        }
    }

    /** 判断当前窗口是否处于有效可见状态 */
    public isShowing(): boolean {
        // 1. 综合校验逻辑显示标志与根节点有效激活态
        return this.active && Boolean(this.rootNode && this.rootNode.isValid && this.rootNode.active);
    }

    /** 获取当前窗口绑定的根节点 */
    public getRootNode(): Node | null {
        // 1. 返回已挂载的根节点引用（未挂载时为 null）
        return this.rootNode;
    }

    /** 彻底销毁窗口并清理所有节点监听与领域事件订阅 */
    public dispose(): void {
        // 1. 先执行隐藏流程触发子类 onHide
        this.hide();
        // 2. 解绑所有通过基类注册的节点交互监听并清空列表
        for (const item of this.nodeListeners) {
            if (item.node && item.node.isValid) {
                item.node.off(item.eventType, item.handler);
            }
        }
        this.nodeListeners.length = 0;
        // 3. 按 target 批量注销本窗口在 EventBus 上的所有订阅
        EventBus.offTarget(this);

        // 4. 销毁预制体根节点并置空引用
        if (this.rootNode && this.rootNode.isValid) {
            this.rootNode.destroy();
        }
        this.rootNode = null;
    }

    /** 子类初始化钩子：在首次挂载根节点后绑定组件与事件 */
    protected abstract onInit(): void;
    /** 子类显示钩子：在窗口每次打开时根据参数刷新视图 */
    protected abstract onShow(args?: unknown): void;

    /** 子类隐藏钩子：窗口隐藏时按需释放临时状态 */
    protected onHide(): void {
        // 1. 默认空实现，由子类按需覆写
    }

    /** 向全局事件总线注册绑定至当前视图实例的领域事件监听器 */
    protected addEvent<T = unknown>(eventName: EventName, handler: EventHandler<T>): void {
        // 1. 以当前视图为 target 订阅事件，便于 dispose 时统一注销
        EventBus.on<T>(eventName, handler, this);
    }

    /** 按相对路径在预制体根节点下查找子节点 */
    protected findNode(relativePath: string): Node {
        // 1. 校验根节点已成功挂载
        if (!this.rootNode) {
            throw new Error(`[${this.windowName}] 尚未挂载根节点，无法查找: ${relativePath}`);
        }
        // 2. 按路径查找目标子节点，不存在则抛出明确错误
        const target = this.rootNode.getChildByPath(relativePath);
        if (!target) {
            throw new Error(`[${this.windowName}] 缺少预制体节点路径: ${relativePath}`);
        }
        // 3. 返回查找到的节点
        return target;
    }

    /** 按相对路径获取节点上的指定内置组件 */
    protected getComp<T extends Component>(relativePath: string, ctor: CocosComponentCtor<T>): T {
        // 1. 先按相对路径定位目标节点
        const node = this.findNode(relativePath);
        // 2. 获取指定类型组件，缺失时抛出异常
        const comp = node.getComponent(ctor);
        if (!comp) {
            throw new Error(`[${this.windowName}] 节点 ${relativePath} 缺少内置组件 ${ctor.name}`);
        }
        // 3. 返回组件实例
        return comp;
    }

    /** 按相对路径获取 Label 文本组件 */
    protected getLabel(relativePath: string): Label {
        // 1. 委托通用组件查找方法获取 Label
        return this.getComp(relativePath, Label);
    }

    /** 按相对路径获取 Sprite 精灵组件 */
    protected getSprite(relativePath: string): Sprite {
        // 1. 委托通用组件查找方法获取 Sprite
        return this.getComp(relativePath, Sprite);
    }

    /** 按相对路径获取 Button 按钮组件 */
    protected getButton(relativePath: string): Button {
        // 1. 委托通用组件查找方法获取 Button
        return this.getComp(relativePath, Button);
    }

    /** 按相对路径获取 EditBox 输入框组件 */
    protected getEditBox(relativePath: string): EditBox {
        // 1. 委托通用组件查找方法获取 EditBox
        return this.getComp(relativePath, EditBox);
    }

    /** 按相对路径获取 ScrollView 滚动视图组件 */
    protected getScrollView(relativePath: string): ScrollView {
        // 1. 委托通用组件查找方法获取 ScrollView
        return this.getComp(relativePath, ScrollView);
    }

    /** 按相对路径查找按钮节点并绑定受异常保护的点击回调 */
    protected bindClick(relativePath: string, action: () => void | Promise<void>): void {
        // 1. 查找目标按钮节点
        const node = this.findNode(relativePath);
        // 2. 绑定点击事件处理函数
        this.bindNodeClick(node, action);
    }

    /** 为指定节点绑定受异常保护的按钮点击事件并纳入生命周期管理 */
    protected bindNodeClick(node: Node, action: () => void | Promise<void>): void {
        // 1. 包装带异常兜底的执行回调
        const handler = (): void => {
            void this.runGuardedAction(action);
        };
        // 2. 注册点击监听并记录到 nodeListeners 以便销毁时解绑
        node.on(Button.EventType.CLICK, handler);
        this.nodeListeners.push({ node, eventType: Button.EventType.CLICK, handler });
    }

    /** 为指定路径的输入框绑定回车提交事件并纳入生命周期管理 */
    protected bindEditReturn(relativePath: string, action: () => void | Promise<void>): void {
        // 1. 查找目标输入框节点
        const node = this.findNode(relativePath);
        // 2. 包装带异常兜底的回车提交回调
        const handler = (): void => {
            void this.runGuardedAction(action);
        };
        // 3. 注册回车监听并记录到 nodeListeners 以便销毁时解绑
        node.on(EditBox.EventType.EDITING_RETURN, handler);
        this.nodeListeners.push({ node, eventType: EditBox.EventType.EDITING_RETURN, handler });
    }

    /** 安全执行同步或异步 UI 交互动作，统一捕获错误并弹出 Toast */
    private async runGuardedAction(action: () => void | Promise<void>): Promise<void> {
        try {
            // 1. 执行交互动作并等待可能的异步 Promise 完成
            await action();
        } catch (err) {
            // 2. 记录控制台错误并展示统一错误提示条
            console.error(`[${this.windowName}] UI 交互异常:`, err);
            await ToastManager.show(FormatUtil.formatError(err), ToastKindConst.Error);
        }
    }
}
