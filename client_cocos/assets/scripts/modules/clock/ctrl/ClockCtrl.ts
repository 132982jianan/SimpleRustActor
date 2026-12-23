import { EventConst } from '../../../constant/EventConst';
import { NetConst } from '../../../constant/NetConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { EventBus } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { NetClient } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { ClockModel } from '../model/ClockModel';

/**
 * 分布式逻辑时钟控制器：每条协议与事件一对一绑定独立 onXxx 方法。
 */
export class ClockCtrl {
    private static instance: ClockCtrl | null = null;
    private elapsedSec = 0;

    /** 获取逻辑时钟控制器单例 */
    public static getInstance(): ClockCtrl {
        // 1. 懒加载创建并返回唯一实例
        if (!this.instance) {
            this.instance = new ClockCtrl();
        }
        return this.instance;
    }

    /** 初始化时钟下行协议监听与会话重置事件订阅 */
    public init(): void {
        // 1. 注册心跳回包与服务端时间同步推送协议
        NetClient.register(proto.MsgId.MsgHeartBeatResp, proto.HeartBeatResp, this.onHeartBeatResp, this);
        NetClient.register(proto.MsgId.MsgGameTimeSyncPush, proto.GameTimeSyncPush, this.onGameTimeSyncPush, this);
        // 2. 订阅会话重置事件以清空本地时间偏移
        EventBus.on(EventConst.SessionResetEvent, this.onSessionReset, this);
    }

    /** 逐帧累计时间并按固定间隔刷新逻辑时钟 */
    public tick(dt: number): void {
        // 1. 累加帧间隔，未达到刷新周期则直接返回
        this.elapsedSec += dt;
        if (this.elapsedSec < NetConst.ClockRefreshIntervalSec) {
            return;
        }
        // 2. 重置计时器、推进当前逻辑时间并广播时钟更新事件
        this.elapsedSec = 0;
        ClockModel.refreshNow();
        EventBus.emit(EventConst.ClockUpdatedEvent);
    }

    /** 根据服务端时间戳同步本地逻辑时钟并通知界面 */
    public syncFromServer(serverMs: number): void {
        // 1. 过滤无效的服务端时间戳
        if (serverMs <= 0) {
            return;
        }
        // 2. 更新时钟模型偏移量并广播刷新事件
        ClockModel.syncServerTime(serverMs);
        EventBus.emit(EventConst.ClockUpdatedEvent);
    }

    /** 处理心跳响应并校准逻辑时钟 */
    private onHeartBeatResp(resp: proto.HeartBeatResp): void {
        // 1. 提取心跳回包中的服务端时间并同步
        this.syncFromServer(ProtoCodec.toSafeNumber(resp.serverTime));
    }

    /** 处理服务端主动下发的逻辑时间同步推送 */
    private async onGameTimeSyncPush(push: proto.GameTimeSyncPush): Promise<void> {
        // 1. 同步最新的服务端逻辑时间
        this.syncFromServer(ProtoCodec.toSafeNumber(push.serverTime));
        // 2. 弹出轻提示告知玩家时钟已同步
        await ToastManager.show('服务端逻辑时钟已同步更新', ToastKindConst.Info);
    }

    /** 处理会话重置事件，清零累计时间并重置时钟模型 */
    private onSessionReset(): void {
        // 1. 重置帧累计计时器与时钟数据模型
        this.elapsedSec = 0;
        ClockModel.reset();
    }
}
