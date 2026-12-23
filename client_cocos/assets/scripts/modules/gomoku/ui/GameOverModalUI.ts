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
    public constructor() {
        super(UIWindowConst.GameOverModalUI);
    }

    protected onInit(): void {
        this.bindClick(P.ReturnLobbyBtn, () => GomokuCtrl.getInstance().returnToLobby());
    }

    protected onShow(): void {
        const result = GomokuModel.getGameOver();
        if (!result) {
            return;
        }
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

        this.getLabel(P.ReasonText).string = FormatUtil.formatGameOverReason(result.reason);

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

        UIFactory.refreshLayout(list);
    }
}
