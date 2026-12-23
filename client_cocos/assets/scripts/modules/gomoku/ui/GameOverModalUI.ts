import { Label } from 'cc';
import { hexColor, ThemeColorHexConst } from '../../../constant/ThemeColorConst';
import { UINodePathConst } from '../../../constant/UINodePathConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { BaseUI } from '../../../core/BaseUI';
import { FormatUtil } from '../../../core/FormatUtil';
import { UIFactory } from '../../../core/UIFactory';
import { proto } from '../../../proto/game_proto';
import { PlayerModel } from '../../player/model/PlayerModel';
import { GomokuCtrl } from '../ctrl/GomokuCtrl';
import { GomokuModel } from '../model/GomokuModel';

const P = UINodePathConst.GameOverModal;

/**
 * 五子棋终局结算弹窗（绑定无脚本 GameOverModalUI.prefab）。
 */
export class GameOverModalUI extends BaseUI {
    /** 构造终局结算弹窗视图实例 */
    public constructor() {
        // 1. 绑定终局结算弹窗对应的窗口标识
        super(UIWindowConst.GameOverModalUI);
    }

    /** 初始化返回大厅按钮绑定 */
    protected onInit(): void {
        // 1. 绑定返回大厅按钮点击回调
        this.bindClick(P.ReturnLobbyBtn, () => GomokuCtrl.getInstance().returnToLobby());
    }

    /** 展示结算弹窗时渲染胜负标题、终局原因与双方结算明细 */
    protected onShow(): void {
        // 1. 获取终局结算数据，为空则直接跳过渲染
        const result = GomokuModel.getGameOver();
        if (!result) {
            return;
        }
        // 2. 根据胜方颜色与己方 ID 渲染胜/负/和主标题及对应主题色
        const meId = PlayerModel.getPlayer()?.playerId ?? 0;
        const titleLabel = this.getLabel(P.TitleText);

        if (result.winnerColor === proto.GomokuPieceColor.GomokuPieceNone) {
            titleLabel.string = '本局和棋';
            titleLabel.color = hexColor(ThemeColorHexConst.AccentBlue);
        } else if (meId > 0 && result.winnerPlayerId === meId) {
            titleLabel.string = '恭喜获胜！';
            titleLabel.color = hexColor(ThemeColorHexConst.AccentGoldLight);
        } else {
            titleLabel.string = '惜败一局';
            titleLabel.color = hexColor(ThemeColorHexConst.DangerRedLight);
        }

        // 3. 格式化并展示终局原因
        this.getLabel(P.ReasonText).string = FormatUtil.formatGameOverReason(result.reason);

        // 4. 清空旧节点并动态构建每位玩家的积分与金豆变动卡片
        const list = this.findNode(P.DetailsContainer);
        list.removeAllChildren();

        for (const item of result.details) {
            const isWin = result.winnerPlayerId > 0 && item.playerId === result.winnerPlayerId;
            const row = UIFactory.createCard(list, {
                name: `Settle_${item.playerId}`,
                width: 530,
                height: 68,
                color: hexColor(isWin ? ThemeColorHexConst.BgSlateHover : ThemeColorHexConst.BgSlateCard, 245),
            });

            UIFactory.createLabel(row, {
                name: 'Player',
                text: `${item.nickname}（${FormatUtil.formatColorName(item.color)}）`,
                width: 240,
                height: 28,
                x: -130,
                y: 12,
                fontSize: 16,
                bold: true,
                color: hexColor(ThemeColorHexConst.TextPrimary),
            });
            UIFactory.createLabel(row, {
                name: 'Delta',
                text: `积分 ${FormatUtil.formatSignedDelta(item.scoreDelta)} · 豆 ${FormatUtil.formatSignedDelta(item.beansDelta)}`,
                width: 240,
                height: 24,
                x: -130,
                y: -14,
                fontSize: 14,
                color: hexColor(item.scoreDelta >= 0 ? ThemeColorHexConst.AccentJade : ThemeColorHexConst.DangerRedLight),
            });
            UIFactory.createLabel(row, {
                name: 'Totals',
                text: `最新积分 ${item.newScore}\n最新豆子 ${item.newBeans}`,
                width: 220,
                height: 48,
                x: 138,
                y: 0,
                fontSize: 14,
                align: Label.HorizontalAlign.RIGHT,
                color: hexColor(ThemeColorHexConst.TextSecondary),
            });
        }

        // 5. 刷新列表布局
        UIFactory.refreshLayout(list);
    }
}
