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
    public static createCard(parent: Node, opt: DynamicCardOptions): Node {
        const node = new Node(opt.name);
        node.layer = Layers.Enum.UI_2D;
        node.setParent(parent);

        const tf = node.addComponent(UITransform);
        tf.setAnchorPoint(opt.anchorX ?? 0.5, opt.anchorY ?? 0.5);
        node.setPosition(opt.x ?? 0, opt.y ?? 0, 0);

        const sp = node.addComponent(Sprite);
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        sp.type = opt.sliced === false ? Sprite.Type.SIMPLE : Sprite.Type.SLICED;
        const framePath = opt.spritePath ?? ResPathConst.SpriteRoundedRect;
        const frame = ResourceLoader.getCachedSpriteFrame(framePath);
        if (frame) {
            sp.spriteFrame = frame;
        }
        sp.color = opt.color;

        tf.setContentSize(opt.width, opt.height);
        return node;
    }

    public static makeCardButton(cardNode: Node, interactable = true): Button {
        const button = cardNode.getComponent(Button) ?? cardNode.addComponent(Button);
        button.target = cardNode;
        button.transition = Button.Transition.SCALE;
        button.zoomScale = 0.98;
        button.interactable = interactable;
        return button;
    }

    public static createLabel(parent: Node, opt: DynamicLabelOptions): Label {
        const node = new Node(opt.name);
        node.layer = Layers.Enum.UI_2D;
        node.setParent(parent);

        const tf = node.addComponent(UITransform);
        tf.setAnchorPoint(opt.anchorX ?? 0.5, opt.anchorY ?? 0.5);
        tf.setContentSize(opt.width, opt.height);
        node.setPosition(opt.x ?? 0, opt.y ?? 0, 0);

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

        tf.setContentSize(opt.width, opt.height);
        return label;
    }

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

        const button = node.addComponent(Button);
        button.target = node;
        button.transition = Button.Transition.SCALE;
        button.zoomScale = 0.96;
        button.interactable = interactable;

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

        return { node, button, label };
    }

    public static refreshLayout(container: Node): void {
        const layout = container.getComponent(Layout);
        if (layout) {
            layout.updateLayout(true);
        }
    }
}
