import { Label } from 'cc';
import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst, EventName } from '../../../constant/EventConst';
import { hexColor, ThemeColorHexConst } from '../../../constant/ThemeColorConst';
import { UINodePathConst } from '../../../constant/UINodePathConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { BaseUI } from '../../../core/BaseUI';
import { FormatUtil } from '../../../core/FormatUtil';
import { UIFactory } from '../../../core/UIFactory';
import { proto } from '../../../proto/game_proto';
import { GomokuBoardWidget } from '../../gomoku/ui/GomokuBoardWidget';
import { ReplayCtrl } from '../ctrl/ReplayCtrl';
import { ReplayModel } from '../model/ReplayModel';

const P = UINodePathConst.ReplayModal;

/**
 * 72 逻辑小时五子棋棋谱回放弹窗（绑定无脚本 ReplayModalUI.prefab，复用 GomokuBoardWidget）。
 */
export class ReplayModalUI extends BaseUI {
    private boardWidget: GomokuBoardWidget | null = null;

    public constructor() {
        super(UIWindowConst.ReplayModalUI);
    }

    protected onInit(): void {
        this.boardWidget = new GomokuBoardWidget(
            this.findNode(P.BoardArea),
            this.findNode(P.BoardPieceLayer),
            this.findNode(P.BoardLastMoveDot),
            null,
        );

        this.bindClick(P.CloseBtn, () => ReplayCtrl.getInstance().closeReplayModal());
        this.bindClick(P.BtnStart, () => ReplayCtrl.getInstance().jumpToStart());
        this.bindClick(P.BtnPrev, () => ReplayCtrl.getInstance().stepPrev());
        this.bindClick(P.BtnPlayPause, () => ReplayCtrl.getInstance().toggleAutoPlay());
        this.bindClick(P.BtnNext, () => ReplayCtrl.getInstance().stepNext());
        this.bindClick(P.BtnEnd, () => ReplayCtrl.getInstance().jumpToEnd());

        this.subscribeEvent(EventConst.ReplayListUpdatedEvent);
        this.subscribeEvent(EventConst.ReplayActionsUpdatedEvent);
    }

    protected onShow(): void {
        const hours = ConfigManager.global().replayRetentionHours;
        this.getLabel(P.TitleText).string = `近 ${hours} 逻辑小时五子棋棋谱回放`;
        this.getLabel(P.EmptyListText).string = `暂无近 ${hours} 逻辑小时内的终局棋谱`;
        this.renderList();
        this.renderPlayer();
    }

    protected override onHide(): void {
        ReplayModel.setPlaying(false);
    }

    public override dispose(): void {
        if (this.boardWidget) {
            this.boardWidget.dispose();
            this.boardWidget = null;
        }
        super.dispose();
    }

    public onDomainEvent(eventName: EventName): void {
        if (!this.isShowing()) {
            return;
        }
        if (eventName === EventConst.ReplayListUpdatedEvent) {
            this.renderList();
        } else if (eventName === EventConst.ReplayActionsUpdatedEvent) {
            this.renderList();
            this.renderPlayer();
        }
    }

    private renderList(): void {
        const content = this.findNode(P.ListContent);
        content.removeAllChildren();

        const list = ReplayModel.getList();
        const emptyNode = this.findNode(P.EmptyListText);
        emptyNode.active = list.length === 0;

        const selectedId = ReplayModel.getSelectedSummary()?.replayId ?? 0;

        for (const item of list) {
            const isSelected = selectedId === item.replayId;
            const card = UIFactory.createCard(content, {
                name: `Replay_${item.replayId}`,
                width: 374,
                height: 78,
                color: hexColor(isSelected ? ThemeColorHexConst.BgSlateHover : ThemeColorHexConst.BgSlateCard, 248),
            });

            const black = item.players.find((p) => p.color === proto.GomokuPieceColor.GomokuPieceBlack)?.nickname || '黑方';
            const white = item.players.find((p) => p.color === proto.GomokuPieceColor.GomokuPieceWhite)?.nickname || '白方';
            const winnerText = item.winner === proto.GomokuPieceColor.GomokuPieceNone
                ? '和棋'
                : `${FormatUtil.formatColorName(item.winner)}胜`;

            UIFactory.createLabel(card, {
                name: 'Title',
                text: `#${item.replayId}  ${black} vs ${white}`,
                width: 348,
                height: 26,
                x: 0,
                y: 18,
                fontSize: 15,
                bold: true,
                color: hexColor(isSelected ? ThemeColorHexConst.AccentGoldLight : ThemeColorHexConst.TextPrimary),
            });
            UIFactory.createLabel(card, {
                name: 'Sub',
                text: `${winnerText} · ${FormatUtil.formatGameOverReason(item.reason)} · ${item.moveCount}手`,
                width: 348,
                height: 22,
                x: 0,
                y: -4,
                fontSize: 13,
                color: hexColor(ThemeColorHexConst.AccentJade),
            });
            UIFactory.createLabel(card, {
                name: 'Time',
                text: `终局 ${FormatUtil.formatShanghaiShortDateTime(item.endedAt)}`,
                width: 348,
                height: 20,
                x: 0,
                y: -24,
                fontSize: 12,
                color: hexColor(ThemeColorHexConst.TextMuted),
                align: Label.HorizontalAlign.LEFT,
            });

            const btn = UIFactory.createButton(
                card,
                'SelectOverlay',
                '',
                374,
                78,
                0,
                0,
                hexColor(ThemeColorHexConst.BgSlateCard, 0),
                hexColor(ThemeColorHexConst.TextPrimary, 0),
                true,
                12,
            );
            this.bindNodeClick(btn.node, () => ReplayCtrl.getInstance().loadReplay(item.replayId));
        }
    }

    private renderPlayer(): void {
        const summary = ReplayModel.getSelectedSummary();
        const actions = ReplayModel.getActions();
        const cursor = ReplayModel.getCursor();
        const playing = ReplayModel.isPlaying();

        const { boardSize, board, lastMove } = ReplayModel.buildBoardAtCursor();
        this.boardWidget?.render(boardSize, board, lastMove);

        this.getLabel(P.BtnPlayPauseText).string = playing ? '暂停' : '自动播放';
        const hasActions = actions.length > 0;
        this.getButton(P.BtnStart).interactable = hasActions && cursor > 0;
        this.getButton(P.BtnPrev).interactable = hasActions && cursor > 0;
        this.getButton(P.BtnPlayPause).interactable = hasActions;
        this.getButton(P.BtnNext).interactable = hasActions && cursor < actions.length;
        this.getButton(P.BtnEnd).interactable = hasActions && cursor < actions.length;

        const infoLabel = this.getLabel(P.StepInfoText);
        if (!summary) {
            infoLabel.string = '请从左侧选择一局历史棋谱进行复盘';
            return;
        }
        if (cursor === 0) {
            infoLabel.string = `棋谱 #${summary.replayId} · 初始空盘（共 ${actions.length} 步事件）`;
            return;
        }
        const act = actions[cursor - 1];
        const desc = FormatUtil.formatReplayAction(cursor, act.kind, act.color, act.x, act.y);
        infoLabel.string = `${desc}（${cursor}/${actions.length}）`;
    }
}
