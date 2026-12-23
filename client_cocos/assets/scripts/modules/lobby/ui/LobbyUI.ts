import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst, EventName } from '../../../constant/EventConst';
import { UINodePathConst } from '../../../constant/UINodePathConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { BaseUI } from '../../../core/BaseUI';
import { FormatUtil } from '../../../core/FormatUtil';
import { ClockModel } from '../../clock/model/ClockModel';
import { LoginCtrl } from '../../login/ctrl/LoginCtrl';
import { PlayerModel } from '../../player/model/PlayerModel';
import { RankCtrl } from '../../rank/ctrl/RankCtrl';
import { ReplayCtrl } from '../../replay/ctrl/ReplayCtrl';
import { ShopCtrl } from '../../shop/ctrl/ShopCtrl';
import { LobbyCtrl } from '../ctrl/LobbyCtrl';
import { LobbyModel } from '../model/LobbyModel';

const P = UINodePathConst.Lobby;

/**
 * 清风棋亭大厅视图控制器（绑定无脚本 LobbyUI.prefab）。
 */
export class LobbyUI extends BaseUI {
    public constructor() {
        super(UIWindowConst.LobbyUI);
    }

    protected onInit(): void {
        this.bindClick(P.LogoutBtn, () => LoginCtrl.getInstance().logout());
        this.bindClick(P.StartMatchBtn, () => LobbyCtrl.getInstance().startMatch());
        this.bindClick(P.CancelMatchBtn, () => LobbyCtrl.getInstance().cancelMatch());
        this.bindClick(P.ShopCardBtn, () => ShopCtrl.getInstance().openShopModal());
        this.bindClick(P.RankCardBtn, () => RankCtrl.getInstance().openRankModal());
        this.bindClick(P.ReplayCardBtn, () => ReplayCtrl.getInstance().openReplayModal());

        this.subscribeEvent(EventConst.ClockUpdatedEvent);
        this.subscribeEvent(EventConst.PlayerUpdatedEvent);
        this.subscribeEvent(EventConst.MatchUpdatedEvent);
    }

    protected onShow(): void {
        this.renderStaticConfigText();
        this.renderClock();
        this.renderPlayer();
        this.renderMatchState();
    }

    public onDomainEvent(eventName: EventName): void {
        if (!this.isShowing()) {
            return;
        }
        if (eventName === EventConst.ClockUpdatedEvent) {
            this.renderClock();
        } else if (eventName === EventConst.PlayerUpdatedEvent) {
            this.renderPlayer();
        } else if (eventName === EventConst.MatchUpdatedEvent) {
            this.renderMatchState();
        }
    }

    private renderStaticConfigText(): void {
        const cfg = ConfigManager.global();
        const freeBeans = ConfigManager.getFreeShopBeans();
        this.getLabel(P.SectorBadgeText).string = cfg.defaultSectorName;
        this.getLabel(P.MatchCardTitleText).string = `经典 ${cfg.boardSize}×${cfg.boardSize} 五子棋 · 快速匹配`;
        this.getLabel(P.MatchCardDescText).string =
            `入场 ${cfg.matchEntryFee} 豆 · 胜 ${FormatUtil.formatSignedDelta(cfg.scoreWinDelta)} / 负 ${FormatUtil.formatSignedDelta(cfg.scoreLoseDelta)} 积分 · 断线不判负，跨服无感重连`;
        this.getLabel(P.ShopCardSubText).string = `每日免费领 ${freeBeans} 豆 · 模拟购豆`;
        this.getLabel(P.ReplayCardSubText).string = `近 ${cfg.replayRetentionHours} 逻辑小时终局逐手复盘`;
    }

    private renderClock(): void {
        this.getLabel(P.ClockText).string = `逻辑时钟：${ClockModel.getLogicalTimeText()}`;
    }

    private renderPlayer(): void {
        const player = PlayerModel.getPlayer();
        if (!player) {
            return;
        }
        this.getLabel(P.PlayerNameText).string = player.nickname;
        this.getLabel(P.BeansText).string = `豆 ${player.beans}`;
        this.getLabel(P.ScoreText).string = `分 ${player.score}`;
        this.getLabel(P.RecordText).string = `${player.wins}胜${player.losses}负${player.draws}和`;
    }

    private renderMatchState(): void {
        const matching = LobbyModel.isMatching();
        const startBtnNode = this.findNode(P.StartMatchBtn);
        const cancelBtnNode = this.findNode(P.CancelMatchBtn);
        startBtnNode.active = !matching;
        cancelBtnNode.active = matching;

        if (matching) {
            this.getLabel(P.MatchStatusText).string =
                `正在匹配中（当前队列 ${LobbyModel.getQueueSize()} 人），找到对手将自动开房...`;
        } else {
            const fee = ConfigManager.global().matchEntryFee;
            this.getLabel(P.MatchStatusText).string =
                `点击下方按钮入队（预扣 ${fee} 豆，取消全额退还）`;
        }
    }
}
