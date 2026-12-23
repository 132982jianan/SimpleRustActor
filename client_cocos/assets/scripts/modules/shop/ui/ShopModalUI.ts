import { Label } from 'cc';
import { EventConst, EventName } from '../../../constant/EventConst';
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
    public constructor() {
        super(UIWindowConst.ShopModalUI);
    }

    protected onInit(): void {
        this.bindClick(P.CloseBtn, () => ShopCtrl.getInstance().closeShopModal());
        this.subscribeEvent(EventConst.ShopUpdatedEvent);
    }

    protected onShow(): void {
        this.renderShelf();
    }

    public onDomainEvent(eventName: EventName): void {
        if (eventName === EventConst.ShopUpdatedEvent && this.isShowing()) {
            this.renderShelf();
        }
    }

    private renderShelf(): void {
        const day = ShopModel.getDay();
        this.getLabel(P.DayText).string = day
            ? `上海逻辑业务日：${day}（按日限购）`
            : '正在同步商城货架...';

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

        UIFactory.refreshLayout(content);
    }
}
