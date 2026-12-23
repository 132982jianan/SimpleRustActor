import { Label } from 'cc';
import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst } from '../../../constant/EventConst';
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
    /** 构造排行榜弹窗视图实例 */
    public constructor() {
        // 1. 绑定排行榜弹窗对应的窗口标识
        super(UIWindowConst.RankModalUI);
    }

    /** 初始化关闭与双维度页签按钮及排行更新事件订阅 */
    protected onInit(): void {
        // 1. 绑定关闭、积分榜页签与欢乐豆榜页签点击事件
        this.bindClick(P.CloseBtn, () => RankCtrl.getInstance().closeRankModal());
        this.bindClick(P.ScoreTabBtn, () => RankCtrl.getInstance().switchRankType(proto.RankType.RankScore));
        this.bindClick(P.BeansTabBtn, () => RankCtrl.getInstance().switchRankType(proto.RankType.RankBeans));
        // 2. 订阅排行榜数据更新事件
        this.addEvent(EventConst.RankUpdatedEvent, this.onRankUpdated);
    }

    /** 展示弹窗时渲染当前排行榜视图 */
    protected onShow(): void {
        // 1. 渲染页签高亮、我的排名与榜单条目
        this.renderRank();
    }

    /** 响应排行榜更新事件并重绘界面 */
    private onRankUpdated(): void {
        // 1. 窗口可见时刷新排行榜展示
        if (this.isShowing()) {
            this.renderRank();
        }
    }

    /** 渲染双页签样式、榜单描述、个人排名与前 N 名条目列表 */
    private renderRank(): void {
        // 1. 读取双维度榜单配置并更新页签标题与榜单说明
        const currentType = RankModel.getRankType();
        const scoreCfg = ConfigManager.getRank(proto.RankType.RankScore);
        const beansCfg = ConfigManager.getRank(proto.RankType.RankBeans);
        const activeCfg = ConfigManager.getRank(currentType);

        this.getLabel(P.ScoreTabText).string = scoreCfg?.name || '竞技积分榜';
        this.getLabel(P.BeansTabText).string = beansCfg?.name || '欢乐豆榜';
        this.getLabel(P.DescText).string = activeCfg?.desc || 'Redis ZSet 实时排行（同分先达优先）';

        // 2. 根据当前激活维度切换两个页签的背景与字体高亮配色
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

        // 3. 展示玩家自身在当前维度的排名与数值
        const unit = isScore ? '积分' : '欢乐豆';
        const myRank = RankModel.getMyRank();
        const myScore = RankModel.getMyScore();
        this.getLabel(P.MyRankText).string = myRank > 0
            ? `我的排名：第 ${myRank} 名 · 当前${unit}：${myScore}`
            : `我的排名：暂未上榜 · 当前${unit}：${myScore}`;

        // 4. 清空旧列表；无排行数据时显示空态提示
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

        // 5. 遍历榜单条目生成每一行卡片，高亮前三名与本人行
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

        // 6. 刷新排行榜列表布局
        UIFactory.refreshLayout(content);
    }
}
