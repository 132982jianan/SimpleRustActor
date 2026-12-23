import { Label } from 'cc';
import { EventConst } from '../../../constant/EventConst';
import { hexColor, ThemeColorHexConst } from '../../../constant/ThemeColorConst';
import { UINodePathConst } from '../../../constant/UINodePathConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { BaseUI } from '../../../core/BaseUI';
import { FormatUtil } from '../../../core/FormatUtil';
import { UIFactory } from '../../../core/UIFactory';
import { ShopCtrl } from '../ctrl/ShopCtrl';
import { ShopModel } from '../model/ShopModel';

const P = UINodePathConst.ShopModal;

/**
 * 棋亭商城弹窗（绑定无脚本 ShopModalUI.prefab）。
 */
export class ShopModalUI extends BaseUI {
    /** 构造商城弹窗视图实例 */
    public constructor() {
        // 1. 绑定商城弹窗对应的窗口标识
        super(UIWindowConst.ShopModalUI);
    }

    /** 初始化关闭按钮绑定与商城更新事件订阅 */
    protected onInit(): void {
        // 1. 绑定关闭按钮并订阅货架更新事件
        this.bindClick(P.CloseBtn, () => ShopCtrl.getInstance().closeShopModal());
        this.addEvent(EventConst.ShopUpdatedEvent, this.onShopUpdated);
    }

    /** 展示商城弹窗时渲染当前商品货架 */
    protected onShow(): void {
        // 1. 渲染业务日标题与商品列表
        this.renderShelf();
    }

    /** 响应商城数据更新事件并刷新货架 */
    private onShopUpdated(): void {
        // 1. 窗口可见时重绘货架列表
        if (this.isShowing()) {
            this.renderShelf();
        }
    }

    /** 重建商城货架商品卡片与领取/购买按钮 */
    private renderShelf(): void {
        // 1. 渲染当前上海逻辑业务日标题
        const day = ShopModel.getDay();
        this.getLabel(P.DayText).string = day
            ? `上海逻辑业务日：${day}（按日限购）`
            : '正在同步商城货架...';

        // 2. 清空商品容器；无商品时展示空态占位文案
        const content = this.findNode(P.ItemsContent);
        content.removeAllChildren();

        const items = ShopModel.getItems();
        if (items.length === 0) {
            UIFactory.createLabel(content, {
                name: 'Empty',
                text: '暂无可购商品，请稍候...',
                width: 760,
                height: 60,
                fontSize: 16,
                color: hexColor(ThemeColorHexConst.TextMuted),
                align: Label.HorizontalAlign.CENTER,
            });
            return;
        }

        // 3. 遍历商品列表生成商品卡片、限购进度与操作按钮
        for (const item of items) {
            const soldOut = item.dailyLimit > 0 && item.purchased >= item.dailyLimit;
            const isFree = item.priceFen <= 0;

            const card = UIFactory.createCard(content, {
                name: `ShopItem_${item.shopId}`,
                width: 770,
                height: 84,
                color: hexColor(ThemeColorHexConst.BgSlateCard, 248),
            });

            UIFactory.createLabel(card, {
                name: 'Title',
                text: `${item.name}（+${item.beans} 欢乐豆）`,
                width: 440,
                height: 30,
                x: -145,
                y: 16,
                fontSize: 18,
                bold: true,
                color: hexColor(isFree ? ThemeColorHexConst.AccentJade : ThemeColorHexConst.AccentGoldLight),
            });

            UIFactory.createLabel(card, {
                name: 'Sub',
                text: `今日已购：${item.purchased} / ${item.dailyLimit} · 价格：${FormatUtil.formatPriceFen(item.priceFen)}`,
                width: 440,
                height: 26,
                x: -145,
                y: -16,
                fontSize: 14,
                color: hexColor(ThemeColorHexConst.TextSecondary),
            });

            const btnText = soldOut
                ? '今日已领完'
                : (isFree ? '免费领取' : `模拟购买 ${FormatUtil.formatPriceFen(item.priceFen)}`);

            const btn = UIFactory.createButton(
                card,
                'BuyBtn',
                btnText,
                180,
                46,
                275,
                0,
                hexColor(isFree ? ThemeColorHexConst.AccentJadeDark : ThemeColorHexConst.AccentGold),
                hexColor(isFree ? ThemeColorHexConst.TextPrimary : ThemeColorHexConst.TextDarkOnGold),
                !soldOut,
                15,
            );

            if (!soldOut) {
                this.bindNodeClick(btn.node, () => ShopCtrl.getInstance().buyItem(item));
            }
        }

        // 4. 刷新商品列表容器布局
        UIFactory.refreshLayout(content);
    }
}
