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
import { ChatCtrl } from '../../chat/ctrl/ChatCtrl';
import { ChatModel } from '../../chat/model/ChatModel';
import { PlayerModel } from '../../player/model/PlayerModel';
import { GomokuCtrl } from '../ctrl/GomokuCtrl';
import { GomokuModel } from '../model/GomokuModel';
import { BoardClickReceiver, GomokuBoardWidget } from './GomokuBoardWidget';

const P = UINodePathConst.GomokuRoom;

/**
 * 五子棋实时对弈与房间聊天界面控制器（绑定无脚本 GomokuRoomUI.prefab）。
 */
export class GomokuRoomUI extends BaseUI implements BoardClickReceiver {
    private boardWidget: GomokuBoardWidget | null = null;

    public constructor() {
        super(UIWindowConst.GomokuRoomUI);
    }

    protected onInit(): void {
        this.boardWidget = new GomokuBoardWidget(
            this.findNode(P.BoardArea),
            this.findNode(P.BoardPieceLayer),
            this.findNode(P.BoardLastMoveDot),
            this,
        );

        this.bindClick(P.DrawOfferBtn, () => GomokuCtrl.getInstance().offerDraw());
        this.bindClick(P.ResignBtn, () => GomokuCtrl.getInstance().resign());
        this.bindClick(P.BackLobbyBtn, () => GomokuCtrl.getInstance().returnToLobby());
        this.bindClick(P.ChatSendBtn, () => this.sendChat());
        this.bindEditReturn(P.ChatInput, () => this.sendChat());

        this.subscribeEvent(EventConst.RoomUpdatedEvent);
        this.subscribeEvent(EventConst.ChatUpdatedEvent);
    }

    protected onShow(): void {
        const cfg = ConfigManager.global();
        this.getLabel(P.ChatHeaderText).string = `房间聊天（近 ${cfg.chatHistoryLimit} 条）`;
        this.getEditBox(P.ChatInput).maxLength = cfg.chatMaxContentLen;
        this.getLabel(P.RoomHintText).string =
            `提示：点击棋盘交叉点即可落子；断线重连后会自动恢复完整棋盘与近 ${cfg.chatHistoryLimit} 条房聊。`;
        this.renderRoom();
        this.renderChats();
    }

    public override dispose(): void {
        if (this.boardWidget) {
            this.boardWidget.dispose();
            this.boardWidget = null;
        }
        super.dispose();
    }

    public async onBoardCellClick(x: number, y: number): Promise<void> {
        await GomokuCtrl.getInstance().placeStone(x, y);
    }

    public onDomainEvent(eventName: EventName): void {
        if (!this.isShowing()) {
            return;
        }
        if (eventName === EventConst.RoomUpdatedEvent) {
            this.renderRoom();
        } else if (eventName === EventConst.ChatUpdatedEvent) {
            this.renderChats();
        }
    }

    private renderRoom(): void {
        const roomId = GomokuModel.getRoomId();
        const finished = GomokuModel.isFinished();
        const currentTurn = GomokuModel.getCurrentTurn();
        const isMyTurn = GomokuModel.isMyTurn();
        const pendingDrawBy = GomokuModel.getPendingDrawOfferBy();

        this.getLabel(P.RoomTitleText).string = `五子棋对局 · 房间 #${roomId}`;
        this.getLabel(P.StepCountText).string = `总手数：${GomokuModel.getTotalSteps()}`;

        const turnBg = this.getSprite(P.TurnBadgeBg);
        const turnLabel = this.getLabel(P.TurnBadgeText);
        if (finished) {
            turnBg.color = hexColor(ThemeColorHexConst.BgSlateHover);
            turnLabel.color = hexColor(ThemeColorHexConst.TextSecondary);
            turnLabel.string = '本局已结束';
        } else if (isMyTurn) {
            turnBg.color = hexColor(ThemeColorHexConst.AccentGold);
            turnLabel.color = hexColor(ThemeColorHexConst.TextDarkOnGold);
            turnLabel.string = `轮到你落子（${FormatUtil.formatColorName(currentTurn)}）`;
        } else {
            turnBg.color = hexColor(ThemeColorHexConst.BgSlateHover);
            turnLabel.color = hexColor(ThemeColorHexConst.AccentGoldLight);
            turnLabel.string = `等待对手（${FormatUtil.formatColorName(currentTurn)}）`;
        }

        const drawBtn = this.getButton(P.DrawOfferBtn);
        drawBtn.interactable = !finished && pendingDrawBy === 0;
        this.getLabel(P.DrawOfferBtnText).string = pendingDrawBy > 0 ? '求和待回应' : '求和';

        this.getButton(P.ResignBtn).interactable = !finished;
        this.findNode(P.BackLobbyBtn).active = finished;

        this.renderSeat(proto.GomokuPieceColor.GomokuPieceBlack, currentTurn, finished);
        this.renderSeat(proto.GomokuPieceColor.GomokuPieceWhite, currentTurn, finished);

        this.boardWidget?.render(
            GomokuModel.getBoardSize(),
            GomokuModel.getBoard(),
            GomokuModel.getLastMove(),
        );
    }

    private renderSeat(color: number, currentTurn: number, finished: boolean): void {
        const isBlack = color === proto.GomokuPieceColor.GomokuPieceBlack;
        const cardPath = isBlack ? P.BlackSeatCard : P.WhiteSeatCard;
        const namePath = isBlack ? P.BlackSeatNameText : P.WhiteSeatNameText;
        const metaPath = isBlack ? P.BlackSeatMetaText : P.WhiteSeatMetaText;
        const statusPath = isBlack ? P.BlackSeatStatusText : P.WhiteSeatStatusText;

        const seat = GomokuModel.getSeatByColor(color);
        const me = PlayerModel.getPlayer();
        const isActiveTurn = !finished && currentTurn === color;

        this.getSprite(cardPath).color = isActiveTurn
            ? hexColor(ThemeColorHexConst.BgSlateHover, 252)
            : hexColor(ThemeColorHexConst.BgSlateCard, 240);

        if (!seat) {
            this.getLabel(namePath).string = '等待入座';
            this.getLabel(metaPath).string = '积分 -- · 豆 --';
            this.getLabel(statusPath).string = '○ 待加入';
            this.getLabel(statusPath).color = hexColor(ThemeColorHexConst.TextMuted);
            return;
        }

        const selfTag = me && seat.playerId === me.playerId ? '（我）' : '';
        this.getLabel(namePath).string = `${seat.nickname}${selfTag}`;
        this.getLabel(metaPath).string = `积分 ${seat.score} · 豆 ${seat.beans}`;

        const statusLabel = this.getLabel(statusPath);
        if (seat.online) {
            statusLabel.string = isActiveTurn ? '● 在线 · 当前执手' : '● 在线';
            statusLabel.color = hexColor(isActiveTurn ? ThemeColorHexConst.AccentGoldLight : ThemeColorHexConst.AccentJade);
        } else {
            statusLabel.string = '● 离线（保留对局）';
            statusLabel.color = hexColor(ThemeColorHexConst.DangerRedLight);
        }
    }

    private renderChats(): void {
        const content = this.findNode(P.ChatContent);
        content.removeAllChildren();

        const meId = PlayerModel.getPlayer()?.playerId ?? 0;
        const messages = ChatModel.getMessages();

        for (const msg of messages) {
            const isMine = meId > 0 && msg.senderId === meId;
            const row = UIFactory.createCard(content, {
                name: `Chat_${msg.msgUid}`,
                width: 296,
                height: 62,
                color: hexColor(
                    isMine ? ThemeColorHexConst.BgSlateHover : ThemeColorHexConst.BgSlateCard,
                    245,
                ),
            });

            const timeText = FormatUtil.formatShanghaiTimeOnly(msg.timestamp);
            UIFactory.createLabel(row, {
                name: 'Meta',
                text: `${msg.senderName}${isMine ? '（我）' : ''}  ${timeText}`,
                width: 274,
                height: 20,
                x: 0,
                y: 16,
                fontSize: 12,
                color: hexColor(isMine ? ThemeColorHexConst.AccentGoldLight : ThemeColorHexConst.AccentBlue),
                bold: true,
                align: Label.HorizontalAlign.LEFT,
            });
            UIFactory.createLabel(row, {
                name: 'Body',
                text: msg.content,
                width: 274,
                height: 30,
                x: 0,
                y: -10,
                fontSize: 14,
                color: hexColor(ThemeColorHexConst.TextPrimary),
                align: Label.HorizontalAlign.LEFT,
                overflow: Label.Overflow.CLAMP,
            });
        }

        UIFactory.refreshLayout(content);
        const scroll = this.getScrollView(P.ChatScrollView);
        scroll.scrollToBottom(0.15, false);
    }

    private async sendChat(): Promise<void> {
        const input = this.getEditBox(P.ChatInput);
        const sent = await ChatCtrl.getInstance().sendRoomChat(input.string);
        if (sent) {
            input.string = '';
        }
    }
}
