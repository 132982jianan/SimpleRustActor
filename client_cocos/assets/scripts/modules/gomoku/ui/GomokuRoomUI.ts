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

    /** 构造五子棋对局房间视图实例 */
    public constructor() {
        // 1. 绑定对局房间对应的窗口标识
        super(UIWindowConst.GomokuRoomUI);
    }

    /** 初始化棋盘组件、操作按钮与房间/聊天事件绑定 */
    protected onInit(): void {
        // 1. 创建可点击的棋盘渲染与落子封装组件
        this.boardWidget = new GomokuBoardWidget(
            this.findNode(P.BoardArea),
            this.findNode(P.BoardPieceLayer),
            this.findNode(P.BoardLastMoveDot),
            this,
        );

        // 2. 绑定求和、认输、返回大厅及发送聊天交互
        this.bindClick(P.DrawOfferBtn, () => GomokuCtrl.getInstance().offerDraw());
        this.bindClick(P.ResignBtn, () => GomokuCtrl.getInstance().resign());
        this.bindClick(P.BackLobbyBtn, () => GomokuCtrl.getInstance().returnToLobby());
        this.bindClick(P.ChatSendBtn, () => this.sendChat());
        this.bindEditReturn(P.ChatInput, () => this.sendChat());

        // 3. 订阅房间状态与聊天列表刷新事件
        this.addEvent(EventConst.RoomUpdatedEvent, this.onRoomUpdated);
        this.addEvent(EventConst.ChatUpdatedEvent, this.onChatUpdated);
    }

    /** 展示房间界面时初始化配置文案并全量渲染对局与聊天 */
    protected onShow(): void {
        // 1. 按全局配置设置聊天标题、字数上限与底部提示文案
        const cfg = ConfigManager.global();
        this.getLabel(P.ChatHeaderText).string = `房间聊天（近 ${cfg.chatHistoryLimit} 条）`;
        this.getEditBox(P.ChatInput).maxLength = cfg.chatMaxContentLen;
        this.getLabel(P.RoomHintText).string =
            `提示：点击棋盘交叉点即可落子；断线重连后会自动恢复完整棋盘与近 ${cfg.chatHistoryLimit} 条房聊。`;
        // 2. 渲染当前房间对局信息与聊天记录
        this.renderRoom();
        this.renderChats();
    }

    /** 销毁界面时同步释放棋盘组件资源 */
    public override dispose(): void {
        // 1. 先清理棋盘组件触摸监听再调用基类销毁
        if (this.boardWidget) {
            this.boardWidget.dispose();
            this.boardWidget = null;
        }
        super.dispose();
    }

    /** 处理棋盘交叉点点击并委托控制器落子 */
    public async onBoardCellClick(x: number, y: number): Promise<void> {
        // 1. 将点击坐标交由五子棋控制器校验并发送落子请求
        await GomokuCtrl.getInstance().placeStone(x, y);
    }

    /** 响应房间状态变更事件并重绘对局区域 */
    private onRoomUpdated(): void {
        // 1. 仅在窗口显示状态下刷新房间视图
        if (this.isShowing()) {
            this.renderRoom();
        }
    }

    /** 响应聊天更新事件并重绘聊天列表 */
    private onChatUpdated(): void {
        // 1. 仅在窗口显示状态下刷新聊天面板
        if (this.isShowing()) {
            this.renderChats();
        }
    }

    /** 全量渲染房间标题、回合指示条、按钮状态、双方座位与棋盘 */
    private renderRoom(): void {
        // 1. 读取当前房间与回合核心状态，更新标题与总手数
        const roomId = GomokuModel.getRoomId();
        const finished = GomokuModel.isFinished();
        const currentTurn = GomokuModel.getCurrentTurn();
        const isMyTurn = GomokuModel.isMyTurn();
        const pendingDrawBy = GomokuModel.getPendingDrawOfferBy();

        this.getLabel(P.RoomTitleText).string = `五子棋对局 · 房间 #${roomId}`;
        this.getLabel(P.StepCountText).string = `总手数：${GomokuModel.getTotalSteps()}`;

        // 2. 按终局、己方回合或等待对手三种状态刷新顶部回合徽章配色与文案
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

        // 3. 更新求和、认输与返回大厅按钮的可用性及显隐
        const drawBtn = this.getButton(P.DrawOfferBtn);
        drawBtn.interactable = !finished && pendingDrawBy === 0;
        this.getLabel(P.DrawOfferBtnText).string = pendingDrawBy > 0 ? '求和待回应' : '求和';

        this.getButton(P.ResignBtn).interactable = !finished;
        this.findNode(P.BackLobbyBtn).active = finished;

        // 4. 分别刷新黑方与白方座位卡片并重绘棋盘棋子
        this.renderSeat(proto.GomokuPieceColor.GomokuPieceBlack, currentTurn, finished);
        this.renderSeat(proto.GomokuPieceColor.GomokuPieceWhite, currentTurn, finished);

        this.boardWidget?.render(
            GomokuModel.getBoardSize(),
            GomokuModel.getBoard(),
            GomokuModel.getLastMove(),
        );
    }

    /** 渲染指定棋子颜色（黑/白）对应的玩家座位卡片 */
    private renderSeat(color: number, currentTurn: number, finished: boolean): void {
        // 1. 根据黑白棋颜色定位对应的卡片与文本节点路径
        const isBlack = color === proto.GomokuPieceColor.GomokuPieceBlack;
        const cardPath = isBlack ? P.BlackSeatCard : P.WhiteSeatCard;
        const namePath = isBlack ? P.BlackSeatNameText : P.WhiteSeatNameText;
        const metaPath = isBlack ? P.BlackSeatMetaText : P.WhiteSeatMetaText;
        const statusPath = isBlack ? P.BlackSeatStatusText : P.WhiteSeatStatusText;

        // 2. 高亮当前执手方的座位背景
        const seat = GomokuModel.getSeatByColor(color);
        const me = PlayerModel.getPlayer();
        const isActiveTurn = !finished && currentTurn === color;

        this.getSprite(cardPath).color = isActiveTurn
            ? hexColor(ThemeColorHexConst.BgSlateHover, 252)
            : hexColor(ThemeColorHexConst.BgSlateCard, 240);

        // 3. 空座位时展示占位文案并返回
        if (!seat) {
            this.getLabel(namePath).string = '等待入座';
            this.getLabel(metaPath).string = '积分 -- · 豆 --';
            this.getLabel(statusPath).string = '○ 待加入';
            this.getLabel(statusPath).color = hexColor(ThemeColorHexConst.TextMuted);
            return;
        }

        // 4. 填充玩家昵称、积分金豆及在线/执手状态标签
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

    /** 重建房间聊天列表并自动滚动至最新消息 */
    private renderChats(): void {
        // 1. 清空原有聊天项并获取当前消息列表与己方 ID
        const content = this.findNode(P.ChatContent);
        content.removeAllChildren();

        const meId = PlayerModel.getPlayer()?.playerId ?? 0;
        const messages = ChatModel.getMessages();

        // 2. 遍历消息列表动态生成每条聊天卡片（区分己方与对手配色）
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

        // 3. 刷新列表布局并将滚动视图平滑定位到底部
        UIFactory.refreshLayout(content);
        const scroll = this.getScrollView(P.ChatScrollView);
        scroll.scrollToBottom(0.15, false);
    }

    /** 提交输入框中的房间聊天消息并在发送成功后清空输入框 */
    private async sendChat(): Promise<void> {
        // 1. 读取输入框内容发送给聊天控制器，成功时清空输入框
        const input = this.getEditBox(P.ChatInput);
        const sent = await ChatCtrl.getInstance().sendRoomChat(input.string);
        if (sent) {
            input.string = '';
        }
    }
}
