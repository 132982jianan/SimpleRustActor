import { Button, Component, Constructor, EditBox, Label, Node, ScrollView, Sprite } from 'cc';
import { EventName } from '../constant/EventConst';
import { ToastKindConst } from '../constant/ToastKindConst';
import { EventBus, EventSubscriber } from './EventBus';
import { FormatUtil } from './FormatUtil';
import { ToastManager } from './ToastManager';

type CocosComponentCtor<T extends Component> = Constructor<T>;

interface BoundNodeListener {
    node: Node;
    eventType: string;
    handler: () => void;
}

/**
 * 所有无脚本 Prefab 视图控制器的统一基类（对标 client_unity_xlua/Assets/LuaScripts/Core/BaseUI.lua）：
 * 1. Prefab 本身不挂任何自定义脚本，由 UIManager 实例化后把根节点注入本类；
 * 2. 通过 UINodePathConst 语义路径查找内置组件；
 * 3. 统一托管按钮点击与领域事件订阅，所有交互处理器支持 async / await 并在异常时自动 Toast，销毁时一键清理。
 */
export abstract class BaseUI implements EventSubscriber {
    public readonly windowName: string;
    protected rootNode: Node | null = null;
    private readonly nodeListeners: BoundNodeListener[] = [];
    private readonly subscribedEvents: EventName[] = [];
    private active = false;

    protected constructor(windowName: string) {
        this.windowName = windowName;
    }

    public mount(rootNode: Node): void {
        this.rootNode = rootNode;
        this.onInit();
    }

    public show(args?: unknown): void {
        if (!this.rootNode || !this.rootNode.isValid) {
            return;
        }
        this.rootNode.active = true;
        this.active = true;
        this.onShow(args);
    }

    public hide(): void {
        if (!this.active) {
            return;
        }
        this.active = false;
        this.onHide();
        if (this.rootNode && this.rootNode.isValid) {
            this.rootNode.active = false;
        }
    }

    public isShowing(): boolean {
        return this.active && Boolean(this.rootNode && this.rootNode.isValid && this.rootNode.active);
    }

    public getRootNode(): Node | null {
        return this.rootNode;
    }

    public dispose(): void {
        this.hide();
        for (const item of this.nodeListeners) {
            if (item.node && item.node.isValid) {
                item.node.off(item.eventType, item.handler);
            }
        }
        this.nodeListeners.length = 0;

        for (const ev of this.subscribedEvents) {
            EventBus.unsubscribe(ev, this);
        }
        this.subscribedEvents.length = 0;

        if (this.rootNode && this.rootNode.isValid) {
            this.rootNode.destroy();
        }
        this.rootNode = null;
    }

    protected abstract onInit(): void;
    protected abstract onShow(args?: unknown): void;

    protected onHide(): void {
        // 子类按需覆写
    }

    public onDomainEvent(_eventName: EventName, _payload?: unknown): void | Promise<void> {
        // 子类按需覆写
    }

    protected subscribeEvent(eventName: EventName): void {
        if (this.subscribedEvents.includes(eventName)) {
            return;
        }
        this.subscribedEvents.push(eventName);
        EventBus.subscribe(eventName, this);
    }

    protected findNode(relativePath: string): Node {
        if (!this.rootNode) {
            throw new Error(`[${this.windowName}] 尚未挂载根节点，无法查找: ${relativePath}`);
        }
        const target = this.rootNode.getChildByPath(relativePath);
        if (!target) {
            throw new Error(`[${this.windowName}] 缺少预制体节点路径: ${relativePath}`);
        }
        return target;
    }

    protected getComp<T extends Component>(relativePath: string, ctor: CocosComponentCtor<T>): T {
        const node = this.findNode(relativePath);
        const comp = node.getComponent(ctor);
        if (!comp) {
            throw new Error(`[${this.windowName}] 节点 ${relativePath} 缺少内置组件 ${ctor.name}`);
        }
        return comp;
    }

    protected getLabel(relativePath: string): Label {
        return this.getComp(relativePath, Label);
    }

    protected getSprite(relativePath: string): Sprite {
        return this.getComp(relativePath, Sprite);
    }

    protected getButton(relativePath: string): Button {
        return this.getComp(relativePath, Button);
    }

    protected getEditBox(relativePath: string): EditBox {
        return this.getComp(relativePath, EditBox);
    }

    protected getScrollView(relativePath: string): ScrollView {
        return this.getComp(relativePath, ScrollView);
    }

    protected bindClick(relativePath: string, action: () => void | Promise<void>): void {
        const node = this.findNode(relativePath);
        this.bindNodeClick(node, action);
    }

    protected bindNodeClick(node: Node, action: () => void | Promise<void>): void {
        const handler = (): void => {
            void this.runGuardedAction(action);
        };
        node.on(Button.EventType.CLICK, handler);
        this.nodeListeners.push({ node, eventType: Button.EventType.CLICK, handler });
    }

    protected bindEditReturn(relativePath: string, action: () => void | Promise<void>): void {
        const node = this.findNode(relativePath);
        const handler = (): void => {
            void this.runGuardedAction(action);
        };
        node.on(EditBox.EventType.EDITING_RETURN, handler);
        this.nodeListeners.push({ node, eventType: EditBox.EventType.EDITING_RETURN, handler });
    }

    private async runGuardedAction(action: () => void | Promise<void>): Promise<void> {
        try {
            await action();
        } catch (err) {
            console.error(`[${this.windowName}] UI 交互异常:`, err);
            await ToastManager.show(FormatUtil.formatError(err), ToastKindConst.Error);
        }
    }
}
