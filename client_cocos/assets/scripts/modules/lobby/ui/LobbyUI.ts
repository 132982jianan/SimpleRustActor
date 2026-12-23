import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst } from '../../../constant/EventConst';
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
    /** 构造大厅界面视图实例 */
    public constructor() {
        // 1. 绑定大厅界面对应的窗口标识
        super(UIWindowConst.LobbyUI);
    }

    /** 初始化大厅按钮交互与业务事件订阅 */
    protected onInit(): void {
        // 1. 绑定登出、快速匹配、商城、排行榜及复盘入口按钮事件
        this.bindClick(P.LogoutBtn, () => LoginCtrl.getInstance().logout());
        this.bindClick(P.StartMatchBtn, () => LobbyCtrl.getInstance().startMatch());
        this.bindClick(P.CancelMatchBtn, () => LobbyCtrl.getInstance().cancelMatch());
        this.bindClick(P.ShopCardBtn, () => ShopCtrl.getInstance().openShopModal());
        this.bindClick(P.RankCardBtn, () => RankCtrl.getInstance().openRankModal());
        this.bindClick(P.ReplayCardBtn, () => ReplayCtrl.getInstance().openReplayModal());

        // 2. 订阅逻辑时钟、玩家资产与匹配状态刷新事件
        this.addEvent(EventConst.ClockUpdatedEvent, this.onClockUpdated);
        this.addEvent(EventConst.PlayerUpdatedEvent, this.onPlayerUpdated);
        this.addEvent(EventConst.MatchUpdatedEvent, this.onMatchUpdated);
    }

    /** 展示大厅界面时全量刷新静态配置文案与动态状态 */
    protected onShow(): void {
        // 1. 依次渲染配置说明、逻辑时钟、玩家档案与匹配状态区域
        this.renderStaticConfigText();
        this.renderClock();
        this.renderPlayer();
        this.renderMatchState();
    }

    /** 响应时钟更新事件并刷新时间文本 */
    private onClockUpdated(): void {
        // 1. 窗口可见时刷新逻辑时钟显示
        if (this.isShowing()) {
            this.renderClock();
        }
    }

    /** 响应玩家信息更新事件并刷新档案栏 */
    private onPlayerUpdated(): void {
        // 1. 窗口可见时刷新玩家信息栏
        if (this.isShowing()) {
            this.renderPlayer();
        }
    }

    /** 响应匹配状态变更事件并刷新匹配卡片 */
    private onMatchUpdated(): void {
        // 1. 窗口可见时刷新匹配按钮与文案状态
        if (this.isShowing()) {
            this.renderMatchState();
        }
    }

    /** 根据全局配置渲染大厅静态规则与入口说明文案 */
    private renderStaticConfigText(): void {
        // 1. 读取全局配置与免费金豆档位配置
        const cfg = ConfigManager.global();
        const freeBeans = ConfigManager.getFreeShopBeans();
        // 2. 填充区服徽章、匹配卡片规则、商城与复盘副标题文案
        this.getLabel(P.SectorBadgeText).string = cfg.defaultSectorName;
        this.getLabel(P.MatchCardTitleText).string = `经典 ${cfg.boardSize}×${cfg.boardSize} 五子棋 · 快速匹配`;
        this.getLabel(P.MatchCardDescText).string =
            `入场 ${cfg.matchEntryFee} 豆 · 胜 ${FormatUtil.formatSignedDelta(cfg.scoreWinDelta)} / 负 ${FormatUtil.formatSignedDelta(cfg.scoreLoseDelta)} 积分 · 断线不判负，跨服无感重连`;
        this.getLabel(P.ShopCardSubText).string = `每日免费领 ${freeBeans} 豆 · 模拟购豆`;
        this.getLabel(P.ReplayCardSubText).string = `近 ${cfg.replayRetentionHours} 逻辑小时终局逐手复盘`;
    }

    /** 渲染当前逻辑时钟文本 */
    private renderClock(): void {
        // 1. 从时钟模型获取格式化时间并写入文本节点
        this.getLabel(P.ClockText).string = `逻辑时钟：${ClockModel.getLogicalTimeText()}`;
    }

    /** 渲染顶部玩家昵称、金豆、积分与战绩 */
    private renderPlayer(): void {
        // 1. 未获取到玩家档案时跳过渲染
        const player = PlayerModel.getPlayer();
        if (!player) {
            return;
        }
        // 2. 更新昵称、金豆、积分与胜负和战绩显示
        this.getLabel(P.PlayerNameText).string = player.nickname;
        this.getLabel(P.BeansText).string = `豆 ${player.beans}`;
        this.getLabel(P.ScoreText).string = `分 ${player.score}`;
        this.getLabel(P.RecordText).string = `${player.wins}胜${player.losses}负${player.draws}和`;
    }

    /** 根据匹配队列状态切换开始/取消按钮及提示文案 */
    private renderMatchState(): void {
        // 1. 根据匹配状态显隐开始匹配与取消匹配按钮
        const matching = LobbyModel.isMatching();
        const startBtnNode = this.findNode(P.StartMatchBtn);
        const cancelBtnNode = this.findNode(P.CancelMatchBtn);
        startBtnNode.active = !matching;
        cancelBtnNode.active = matching;

        // 2. 渲染匹配队列人数或入场费用提示文案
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
