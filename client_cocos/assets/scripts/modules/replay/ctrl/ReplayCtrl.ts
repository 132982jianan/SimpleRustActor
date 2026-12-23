import { EventConst } from '../../../constant/EventConst';
import { NetConst } from '../../../constant/NetConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { EventBus } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { UIManager } from '../../../core/UIManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { NetClient } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { ReplayApi } from '../api/ReplayApi';
import { ReplayModel } from '../model/ReplayModel';

/**
 * 72 逻辑小时棋谱回放控制器：每条协议与事件一对一绑定独立 onXxx 方法。
 */
export class ReplayCtrl {
    private static instance: ReplayCtrl | null = null;
    private playElapsedSec = 0;

    /** 获取棋谱回放控制器单例 */
    public static getInstance(): ReplayCtrl {
        // 1. 懒加载创建并返回唯一实例
        if (!this.instance) {
            this.instance = new ReplayCtrl();
        }
        return this.instance;
    }

    /** 初始化棋谱回放协议监听与会话重置订阅 */
    public init(): void {
        // 1. 注册棋谱列表与单局棋谱动作回包协议
        NetClient.register(proto.MsgId.MsgGomokuReplayListResp, proto.GomokuReplayListResp, this.onReplayListResp, this);
        NetClient.register(proto.MsgId.MsgGomokuReplayPlayResp, proto.GomokuReplayPlayResp, this.onReplayPlayResp, this);
        // 2. 订阅会话重置事件以清空回放缓存
        EventBus.on(EventConst.SessionResetEvent, this.onSessionReset, this);
    }

    /** 打开棋谱回放弹窗并拉取近期终局列表 */
    public async openReplayModal(): Promise<void> {
        // 1. 清空旧选中状态并归零自动播放计时器
        ReplayModel.clearSelection();
        this.playElapsedSec = 0;
        // 2. 展示回放弹窗并向服务端请求棋谱列表
        await UIManager.showWindow(UIWindowConst.ReplayModalUI);
        ReplayApi.sendReplayList();
    }

    /** 关闭棋谱回放弹窗并停止自动播放 */
    public closeReplayModal(): void {
        // 1. 暂停播放、清零计时器并隐藏回放窗口
        ReplayModel.setPlaying(false);
        this.playElapsedSec = 0;
        UIManager.hideWindow(UIWindowConst.ReplayModalUI);
    }

    /** 加载指定棋谱 ID 的完整落子动作序列 */
    public loadReplay(replayId: number): void {
        // 1. 停止当前自动播放并向服务端拉取目标棋谱动作
        ReplayModel.setPlaying(false);
        this.playElapsedSec = 0;
        ReplayApi.sendReplayPlay(replayId);
    }

    /** 跳转到棋谱开局空盘（第 0 步） */
    public jumpToStart(): void {
        // 1. 暂停播放、将游标归零并刷新回放界面
        ReplayModel.setPlaying(false);
        ReplayModel.setCursor(0);
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    /** 后退一步复盘游标 */
    public stepPrev(): void {
        // 1. 暂停播放、游标前移一步并通知界面刷新
        ReplayModel.setPlaying(false);
        ReplayModel.setCursor(ReplayModel.getCursor() - 1);
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    /** 前进一步复盘游标 */
    public stepNext(): void {
        // 1. 暂停播放、游标后移一步并通知界面刷新
        ReplayModel.setPlaying(false);
        ReplayModel.setCursor(ReplayModel.getCursor() + 1);
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    /** 跳转到棋谱终局最后一步 */
    public jumpToEnd(): void {
        // 1. 暂停播放、将游标定位到末步并刷新界面
        ReplayModel.setPlaying(false);
        ReplayModel.setCursor(ReplayModel.getActions().length);
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    /** 切换自动播放与暂停状态 */
    public toggleAutoPlay(): void {
        // 1. 反转播放标志、清零间隔计时器并通知界面更新按钮状态
        const nextPlaying = !ReplayModel.isPlaying();
        ReplayModel.setPlaying(nextPlaying);
        this.playElapsedSec = 0;
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    /** 逐帧推进自动播放计时器并按固定间隔步进棋谱 */
    public tick(dt: number): void {
        // 1. 非自动播放状态直接返回
        if (!ReplayModel.isPlaying()) {
            return;
        }
        // 2. 累计经过时间，未达到步进间隔则返回
        this.playElapsedSec += dt;
        if (this.playElapsedSec < NetConst.ReplayAutoPlayIntervalSec) {
            return;
        }
        // 3. 归零计时器、前进一步并广播回放画面更新
        this.playElapsedSec = 0;
        ReplayModel.setCursor(ReplayModel.getCursor() + 1);
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    /** 处理历史棋谱列表响应并刷新左侧列表 */
    private async onReplayListResp(resp: proto.GomokuReplayListResp): Promise<void> {
        // 1. 失败时弹出错误提示并返回
        if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
            return;
        }
        // 2. 写入棋谱摘要列表并派发列表更新事件
        ReplayModel.applyList(resp.games);
        EventBus.emit(EventConst.ReplayListUpdatedEvent);
    }

    /** 处理单局棋谱步序响应并刷新复盘棋盘 */
    private async onReplayPlayResp(resp: proto.GomokuReplayPlayResp): Promise<void> {
        // 1. 失败时弹出错误提示并返回
        if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
            return;
        }
        // 2. 写入选中棋谱的动作序列并派发播放器刷新事件
        const rid = ProtoCodec.toSafeNumber(resp.replayId);
        ReplayModel.applyActions(rid, resp.actions);
        EventBus.emit(EventConst.ReplayActionsUpdatedEvent);
    }

    /** 处理会话重置事件并清空回放状态 */
    private onSessionReset(): void {
        // 1. 清零播放计时器并重置回放模型
        this.playElapsedSec = 0;
        ReplayModel.reset();
    }
}
