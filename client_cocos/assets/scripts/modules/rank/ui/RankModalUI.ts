import { Label } from 'cc';
import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst, EventName } from '../../../constant/EventConst';
import { hexColor, ThemeColorHexConst } from '../../../constant/ThemeColorConst';
import { UINodePathConst } from '../../../constant/UINodePathConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { BaseUI } from '../../../core/BaseUI';
import { UIFactory } from '../../../core/UIFactory';
import { proto } from '../../../proto/game_proto';
import { PlayerModel } from '../../player/model/PlayerModel';
import { RankCtrl } from '../ctrl/RankCtrl';
import { RankModel } from '../model/RankModel';

const P = UINodePathConst.RankModal;

/**
 * 全服双维度排行榜弹窗（绑定无脚本 RankModalUI.prefab，Tab 文案/说明来自 Luban TbRankConfig）。
 */
export class RankModalUI extends BaseUI {
    public constructor() {
        super(UIWindowConst.RankModalUI);
    }

    protected onInit(): void {
        this.bindClick(P.CloseBtn, () => RankCtrl.getInstance().closeRankModal());
        this.bindClick(P.ScoreTabBtn, () => RankCtrl.getInstance().switchRankType(proto.RankType.RankScore));
        this.bindClick(P.BeansTabBtn, () => RankCtrl.getInstance().switchRankType(proto.RankType.RankBeans));
        this.subscribeEvent(EventConst.RankUpdatedEvent);
    }

    protected onShow(): void {
        this.renderRank();
    }

    public onDomainEvent(eventName: EventName): void {
        if (eventName === EventConst.RankUpdatedEvent && this.isShowing()) {
            this.renderRank();
        }
    }

    private renderRank(): void {
        const currentType = RankModel.getRankType();
        const scoreCfg = ConfigManager.getRank(proto.RankType.RankScore);
        const beansCfg = ConfigManager.getRank(proto.RankType.RankBeans);
        const activeCfg = ConfigManager.getRank(currentType);

        this.getLabel(P.ScoreTabText).string = scoreCfg?.name || '竞技积分榜';
        this.getLabel(P.BeansTabText).string = beansCfg?.name || '欢乐豆榜';
        this.getLabel(P.DescText).string = activeCfg?.desc || 'Redis ZSet 实时排行（同分先达优先）';

        const isScore = currentType === proto.RankType.RankScore;
        this.getSprite(P.ScoreTabBtn).color = hexColor(
            isScore ? ThemeColorHexConst.AccentGold : ThemeColorHexConst.BgSlateHover,
        );
        this.getLabel(P.ScoreTabText).color = hexColor(
            isScore ? ThemeColorHexConst.TextDarkOnGold : ThemeColorHexConst.TextPrimary,
        );
        this.getSprite(P.BeansTabBtn).color = hexColor(
            !isScore ? ThemeColorHexConst.AccentGold : ThemeColorHexConst.BgSlateHover,
        );
        this.getLabel(P.BeansTabText).color = hexColor(
            !isScore ? ThemeColorHexConst.TextDarkOnGold : ThemeColorHexConst.TextPrimary,
        );

        const unit = isScore ? '积分' : '欢乐豆';
        const myRank = RankModel.getMyRank();
        const myScore = RankModel.getMyScore();
        this.getLabel(P.MyRankText).string = myRank > 0
            ? `我的排名：第 ${myRank} 名 · 当前${unit}：${myScore}`
            : `我的排名：暂未上榜 · 当前${unit}：${myScore}`;

        const content = this.findNode(P.ListContent);
        content.removeAllChildren();

        const entries = RankModel.getEntries();
        if (entries.length === 0) {
            UIFactory.createLabel(content, {
                name: 'Empty',
                text: '暂无排行数据',
                width: 740,
                height: 60,
                fontSize: 16,
                color: hexColor(ThemeColorHexConst.TextMuted),
                align: Label.HorizontalAlign.CENTER,
            });
            return;
        }

        const meId = PlayerModel.getPlayer()?.playerId ?? 0;
        for (const entry of entries) {
            const isMine = meId > 0 && entry.playerId === meId;
            const row = UIFactory.createCard(content, {
                name: `RankRow_${entry.rank}`,
                width: 754,
                height: 48,
                color: hexColor(isMine ? ThemeColorHexConst.BgSlateHover : ThemeColorHexConst.BgSlateCard, 245),
            });

            const rankColor = entry.rank <= 3
                ? hexColor(ThemeColorHexConst.AccentGoldLight)
                : hexColor(ThemeColorHexConst.TextSecondary);

            UIFactory.createLabel(row, {
                name: 'Rank',
                text: `#${entry.rank}`,
                width: 78,
                height: 32,
                x: -322,
                y: 0,
                fontSize: 17,
                bold: true,
                color: rankColor,
                align: Label.HorizontalAlign.CENTER,
            });
            UIFactory.createLabel(row, {
                name: 'Name',
                text: `${entry.nickname}${isMine ? '（我）' : ''}`,
                width: 390,
                height: 32,
                x: -72,
                y: 0,
                fontSize: 16,
                bold: isMine,
                color: hexColor(ThemeColorHexConst.TextPrimary),
            });
            UIFactory.createLabel(row, {
                name: 'Value',
                text: `${entry.score} ${unit}`,
                width: 210,
                height: 32,
                x: 245,
                y: 0,
                fontSize: 16,
                bold: true,
                color: hexColor(isScore ? ThemeColorHexConst.AccentJade : ThemeColorHexConst.AccentGoldLight),
                align: Label.HorizontalAlign.RIGHT,
            });
        }

        UIFactory.refreshLayout(content);
    }
}
