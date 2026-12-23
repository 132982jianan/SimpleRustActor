import { Label } from 'cc';
import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst } from '../../../constant/EventConst';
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

    /** 构造棋谱回放弹窗视图实例 */
    public constructor() {
        // 1. 绑定回放弹窗对应的窗口标识
        super(UIWindowConst.ReplayModalUI);
    }

    /** 初始化只读棋盘组件、播控按钮与回放事件监听 */
    protected onInit(): void {
        // 1. 创建只读模式的五子棋棋盘组件（不接收落子点击）
        this.boardWidget = new GomokuBoardWidget(
            this.findNode(P.BoardArea),
            this.findNode(P.BoardPieceLayer),
            this.findNode(P.BoardLastMoveDot),
            null,
        );

        // 2. 绑定关闭及开局/上一步/播放暂停/下一步/终局控制按钮
        this.bindClick(P.CloseBtn, () => ReplayCtrl.getInstance().closeReplayModal());
        this.bindClick(P.BtnStart, () => ReplayCtrl.getInstance().jumpToStart());
        this.bindClick(P.BtnPrev, () => ReplayCtrl.getInstance().stepPrev());
        this.bindClick(P.BtnPlayPause, () => ReplayCtrl.getInstance().toggleAutoPlay());
        this.bindClick(P.BtnNext, () => ReplayCtrl.getInstance().stepNext());
        this.bindClick(P.BtnEnd, () => ReplayCtrl.getInstance().jumpToEnd());

        // 3. 订阅棋谱列表更新与回放动作进度更新事件
        this.addEvent(EventConst.ReplayListUpdatedEvent, this.onReplayListUpdated);
        this.addEvent(EventConst.ReplayActionsUpdatedEvent, this.onReplayActionsUpdated);
    }

    /** 展示回放弹窗时填充保留时长文案并渲染列表与播放器 */
    protected onShow(): void {
        // 1. 读取全局保留时长配置并设置弹窗标题与空列表文案
        const hours = ConfigManager.global().replayRetentionHours;
        this.getLabel(P.TitleText).string = `${hours} 逻辑小时五子棋棋谱回放`;
        this.getLabel(P.EmptyListText).string = `暂无近 ${hours} 逻辑小时内的终局棋谱`;
        // 2. 刷新左侧棋谱列表与右侧复盘棋盘区域
        this.renderList();
        this.renderPlayer();
    }

    /** 隐藏弹窗时自动暂停播放 */
    protected override onHide(): void {
        // 1. 停止自动播放避免后台继续推进游标
        ReplayModel.setPlaying(false);
    }

    /** 销毁窗口时同步释放复盘棋盘组件 */
    public override dispose(): void {
        // 1. 释放棋盘组件资源后再调用基类销毁
        if (this.boardWidget) {
            this.boardWidget.dispose();
            this.boardWidget = null;
        }
        super.dispose();
    }

    /** 响应棋谱列表更新事件并刷新左侧列表 */
    private onReplayListUpdated(): void {
        // 1. 窗口可见时重绘棋谱摘要列表
        if (this.isShowing()) {
            this.renderList();
        }
    }

    /** 响应回放步序或游标变更事件并刷新高亮与棋盘 */
    private onReplayActionsUpdated(): void {
        // 1. 窗口可见时同步刷新列表选中态与右侧播放器
        if (this.isShowing()) {
            this.renderList();
            this.renderPlayer();
        }
    }

    /** 重建左侧历史棋谱摘要卡片列表 */
    private renderList(): void {
        // 1. 清空原有列表并按数据是否为空控制空态提示显隐
        const content = this.findNode(P.ListContent);
        content.removeAllChildren();

        const list = ReplayModel.getList();
        const emptyNode = this.findNode(P.EmptyListText);
        emptyNode.active = list.length === 0;

        // 2. 遍历棋谱摘要创建可点击卡片，高亮当前选中的棋谱
        const selectedId = ReplayModel.getSelectedSummary()?.replayId ?? 0;

        for (const item of list) {
            const isSelected = selectedId === item.replayId;
            const card = UIFactory.createCard(content, {
                name: `Replay_${item.replayId}`,
                width: 368,
                height: 76,
                color: hexColor(
                    isSelected ? ThemeColorHexConst.SelectedCardAmber : ThemeColorHexConst.BgSlateCard,
                    255,
                ),
            });
            UIFactory.makeCardButton(card, true);

            const black = item.players.find((p) => p.color === proto.GomokuPieceColor.GomokuPieceBlack)?.nickname || '黑方';
            const white = item.players.find((p) => p.color === proto.GomokuPieceColor.GomokuPieceWhite)?.nickname || '白方';
            const winnerText = item.winner === proto.GomokuPieceColor.GomokuPieceNone
                ? '和棋'
                : `${FormatUtil.formatColorName(item.winner)}胜`;

            UIFactory.createLabel(card, {
                name: 'Title',
                text: `棋谱 #${item.replayId} · [黑]${black} vs [白]${white}`,
                width: 340,
                height: 28,
                x: 0,
                y: 14,
                fontSize: 15,
                bold: true,
                color: hexColor(isSelected ? ThemeColorHexConst.AccentGoldLight : ThemeColorHexConst.TextPrimary),
            });
            UIFactory.createLabel(card, {
                name: 'Sub',
                text: `${item.moveCount} 手 · ${winnerText} · 终局 ${FormatUtil.formatShanghaiShortDateTime(item.endedAt)}`,
                width: 340,
                height: 22,
                x: 0,
                y: -15,
                fontSize: 13,
                color: hexColor(ThemeColorHexConst.TextMuted),
                align: Label.HorizontalAlign.LEFT,
            });

            this.bindNodeClick(card, () => ReplayCtrl.getInstance().loadReplay(item.replayId));
        }

        // 3. 刷新左侧列表布局
        UIFactory.refreshLayout(content);
    }

    /** 根据当前回放游标渲染复盘棋盘、播控按钮可用态及步序描述 */
    private renderPlayer(): void {
        // 1. 按当前游标重建棋盘快照并交由棋盘组件绘制
        const summary = ReplayModel.getSelectedSummary();
        const actions = ReplayModel.getActions();
        const cursor = ReplayModel.getCursor();
        const playing = ReplayModel.isPlaying();

        const { boardSize, board, lastMove } = ReplayModel.buildBoardAtCursor();
        this.boardWidget?.render(boardSize, board, lastMove);

        // 2. 更新自动播放按钮文案与各播控按钮的交互可用状态
        this.getLabel(P.BtnPlayPauseText).string = playing ? '暂停' : '自动播放';
        const hasActions = actions.length > 0;
        this.getButton(P.BtnStart).interactable = hasActions && cursor > 0;
        this.getButton(P.BtnPrev).interactable = hasActions && cursor > 0;
        this.getButton(P.BtnPlayPause).interactable = hasActions;
        this.getButton(P.BtnNext).interactable = hasActions && cursor < actions.length;
        this.getButton(P.BtnEnd).interactable = hasActions && cursor < actions.length;

        // 3. 按未选棋谱、初始空盘或当前步骤渲染底部步序说明文案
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
