import {
    Button,
    Color,
    Label,
    Layers,
    Layout,
    Node,
    Sprite,
    UITransform,
} from 'cc';
import { ResPathConst } from '../constant/ResPathConst';
import { hexColor, ThemeColorHexConst } from '../constant/ThemeColorConst';
import { ResourceLoader } from './ResourceLoader';

export interface DynamicLabelOptions {
    name: string;
    text: string;
    width: number;
    height: number;
    x?: number;
    y?: number;
    fontSize?: number;
    lineHeight?: number;
    color?: Color;
    bold?: boolean;
    align?: Label['horizontalAlign'];
    overflow?: Label['overflow'];
    anchorX?: number;
    anchorY?: number;
}

export interface DynamicCardOptions {
    name: string;
    width: number;
    height: number;
    x?: number;
    y?: number;
    color: Color;
    spritePath?: string;
    sliced?: boolean;
    anchorX?: number;
    anchorY?: number;
}

/**
 * 动态列表项构建工厂（仅用于运行时按服务端下发条数动态生成的列表行：房聊/商城/排行/棋谱/结算明细）。
 * 注意：Cocos 3.8.8 中必须先设 sizeMode = CUSTOM 再赋值 spriteFrame 并重设 contentSize，
 * 否则默认 TRIMMED 模式会把节点尺寸强行覆盖为贴图原尺寸（如 48×48）。
 */
export class UIFactory {
    /** 创建带九宫格/纯色背景精灵的动态卡片容器节点 */
    public static createCard(parent: Node, opt: DynamicCardOptions): Node {
        // 1. 创建 UI_2D 层级节点并挂载到目标父节点
        const node = new Node(opt.name);
        node.layer = Layers.Enum.UI_2D;
        node.setParent(parent);

        // 2. 配置 UITransform 锚点与初始坐标位置
        const tf = node.addComponent(UITransform);
        tf.setAnchorPoint(opt.anchorX ?? 0.5, opt.anchorY ?? 0.5);
        node.setPosition(opt.x ?? 0, opt.y ?? 0, 0);

        // 3. 添加 Sprite 并按 CUSTOM 模式设置精灵帧与底色
        const sp = node.addComponent(Sprite);
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        sp.type = opt.sliced === false ? Sprite.Type.SIMPLE : Sprite.Type.SLICED;
        const framePath = opt.spritePath ?? ResPathConst.SpriteRoundedRect;
        const frame = ResourceLoader.getCachedSpriteFrame(framePath);
        if (frame) {
            sp.spriteFrame = frame;
        }
        sp.color = opt.color;

        // 4. 在赋值 spriteFrame 后重设目标宽高避免被贴图原尺寸覆盖
        tf.setContentSize(opt.width, opt.height);
        return node;
    }

    /** 为卡片节点挂载缩放过渡效果的 Button 组件 */
    public static makeCardButton(cardNode: Node, interactable = true): Button {
        // 1. 复用已有 Button 或新增 Button 组件
        const button = cardNode.getComponent(Button) ?? cardNode.addComponent(Button);
        // 2. 配置缩放反馈参数与可交互状态并返回
        button.target = cardNode;
        button.transition = Button.Transition.SCALE;
        button.zoomScale = 0.98;
        button.interactable = interactable;
        return button;
    }

    /** 在指定父节点下创建配置完整的动态 Label 文本节点 */
    public static createLabel(parent: Node, opt: DynamicLabelOptions): Label {
        // 1. 创建 UI_2D 节点并挂载至父节点
        const node = new Node(opt.name);
        node.layer = Layers.Enum.UI_2D;
        node.setParent(parent);

        // 2. 初始化 UITransform 锚点、尺寸与位置
        const tf = node.addComponent(UITransform);
        tf.setAnchorPoint(opt.anchorX ?? 0.5, opt.anchorY ?? 0.5);
        tf.setContentSize(opt.width, opt.height);
        node.setPosition(opt.x ?? 0, opt.y ?? 0, 0);

        // 3. 挂载 Label 组件并应用字体、字号、配色、对齐与换行配置
        const label = node.addComponent(Label);
        label.useSystemFont = true;
        label.fontFamily = ResPathConst.FontFamilyDefault;
        label.string = opt.text;
        label.fontSize = opt.fontSize ?? 16;
        label.lineHeight = opt.lineHeight ?? Math.round((opt.fontSize ?? 16) * 1.35);
        label.color = opt.color ?? hexColor(ThemeColorHexConst.TextPrimary);
        label.isBold = Boolean(opt.bold);
        label.horizontalAlign = opt.align ?? Label.HorizontalAlign.LEFT;
        label.verticalAlign = Label.VerticalAlign.CENTER;
        label.overflow = opt.overflow ?? Label.Overflow.CLAMP;
        label.enableWrapText = opt.overflow === Label.Overflow.RESIZE_HEIGHT || opt.overflow === Label.Overflow.CLAMP;

        // 4. 确保最终布局尺寸生效并返回 Label 组件
        tf.setContentSize(opt.width, opt.height);
        return label;
    }

    /** 创建带圆角底图、缩放按钮交互与居中文字的动态按钮 */
    public static createButton(
        parent: Node,
        name: string,
        text: string,
        width: number,
        height: number,
        x: number,
        y: number,
        bgColor: Color,
        textColor: Color,
        interactable = true,
        fontSize = 15,
    ): { node: Node; button: Button; label: Label } {
        // 1. 构建按钮圆角底板卡片（禁用态自动切换灰底色）
        const node = this.createCard(parent, {
            name,
            width,
            height,
            x,
            y,
            color: interactable ? bgColor : hexColor(ThemeColorHexConst.ButtonDisabledBg),
            spritePath: ResPathConst.SpriteRoundedRect,
            sliced: true,
        });

        // 2. 挂载 Button 组件并配置缩放点击过渡与交互开关
        const button = node.addComponent(Button);
        button.target = node;
        button.transition = Button.Transition.SCALE;
        button.zoomScale = 0.96;
        button.interactable = interactable;

        // 3. 创建居中加粗的按钮文案 Label（支持自动收缩防溢出）
        const label = this.createLabel(node, {
            name: 'Label',
            text,
            width: width - 12,
            height,
            fontSize,
            lineHeight: height,
            color: interactable ? textColor : hexColor(ThemeColorHexConst.TextMuted),
            bold: true,
            align: Label.HorizontalAlign.CENTER,
            overflow: Label.Overflow.SHRINK,
        });

        // 4. 返回按钮节点、Button 组件与 Label 组件三元组
        return { node, button, label };
    }

    /** 强制立即触发布局容器上的 Layout 重新排版 */
    public static refreshLayout(container: Node): void {
        // 1. 获取容器上的 Layout 组件并在存在时同步刷新排版
        const layout = container.getComponent(Layout);
        if (layout) {
            layout.updateLayout(true);
        }
    }
}
