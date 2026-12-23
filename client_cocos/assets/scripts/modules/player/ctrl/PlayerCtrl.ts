import { EventConst } from '../../../constant/EventConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { EventBus } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { NetClient } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { ClockCtrl } from '../../clock/ctrl/ClockCtrl';
import { PlayerModel } from '../model/PlayerModel';

/**
 * 玩家档案与资产控制器：每条协议与事件一对一绑定独立 onXxx 方法。
 */
export class PlayerCtrl {
    private static instance: PlayerCtrl | null = null;

    /** 获取玩家控制器单例 */
    public static getInstance(): PlayerCtrl {
        // 1. 懒加载创建并返回唯一实例
        if (!this.instance) {
            this.instance = new PlayerCtrl();
        }
        return this.instance;
    }

    /** 初始化玩家信息推送监听与会话重置订阅 */
    public init(): void {
        // 1. 注册玩家档案推送与跨日刷新推送协议
        NetClient.register(proto.MsgId.MsgPlayerInfoPush, proto.PlayerInfoPush, this.onPlayerInfoPush, this);
        NetClient.register(proto.MsgId.MsgPlayerDayChangedPush, proto.PlayerDayChangedPush, this.onPlayerDayChangedPush, this);
        // 2. 订阅会话重置事件以清理本地玩家数据
        EventBus.on(EventConst.SessionResetEvent, this.onSessionReset, this);
    }

    /** 更新本地玩家简要档案并通知界面刷新 */
    public applyPlayerBrief(raw?: proto.IPlayerBrief | null): void {
        // 1. 空数据直接忽略
        if (!raw) {
            return;
        }
        // 2. 写入玩家模型并派发玩家数据更新事件
        PlayerModel.setPlayer(raw);
        EventBus.emit(EventConst.PlayerUpdatedEvent);
    }

    /** 更新本地玩家金豆余额并通知界面刷新 */
    public applyBeans(remainBeans: number): void {
        // 1. 更新模型中的剩余金豆并派发更新事件
        PlayerModel.updateBeans(remainBeans);
        EventBus.emit(EventConst.PlayerUpdatedEvent);
    }

    /** 处理服务端下发的玩家档案推送 */
    private onPlayerInfoPush(push: proto.PlayerInfoPush): void {
        // 1. 将推送的玩家档案应用到本地模型
        this.applyPlayerBrief(push.player);
    }

    /** 处理逻辑业务日跨天推送，同步时钟并刷新玩家数据 */
    private async onPlayerDayChangedPush(push: proto.PlayerDayChangedPush): Promise<void> {
        // 1. 同步推送携带的服务端逻辑时间
        ClockCtrl.getInstance().syncFromServer(ProtoCodec.toSafeNumber(push.serverTime));
        // 2. 更新跨天后的玩家档案数据
        this.applyPlayerBrief(push.player);
        // 3. 弹出跨日额度刷新提示
        await ToastManager.show('已跨入新的逻辑业务日，每日商城额度已刷新', ToastKindConst.Info);
    }

    /** 处理会话重置事件并清空玩家模型 */
    private onSessionReset(): void {
        // 1. 重置本地缓存的玩家档案
        PlayerModel.reset();
    }
}
