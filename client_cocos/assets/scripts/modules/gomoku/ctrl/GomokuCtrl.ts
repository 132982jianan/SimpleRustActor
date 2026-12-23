import { EventConst } from '../../../constant/EventConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { EventBus } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { UIManager } from '../../../core/UIManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { NetClient } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { ChatCtrl } from '../../chat/ctrl/ChatCtrl';
import { LoginCtrl } from '../../login/ctrl/LoginCtrl';
import { PlayerModel } from '../../player/model/PlayerModel';
import { GomokuApi } from '../api/GomokuApi';
import { GomokuModel } from '../model/GomokuModel';

/**
 * 五子棋对局核心控制器：每条协议与事件一对一绑定独立 onXxx 方法。
 */
export class GomokuCtrl {
    private static instance: GomokuCtrl | null = null;

    /** 获取五子棋对局控制器单例 */
    public static getInstance(): GomokuCtrl {
        // 1. 懒加载创建并返回唯一实例
        if (!this.instance) {
            this.instance = new GomokuCtrl();
        }
        return this.instance;
    }

    /** 初始化全部对局下行协议与房间生命周期事件监听 */
    public init(): void {
        // 1. 注册房间快照、落子、认输、求和、在线状态及终局结算协议
        NetClient.register(proto.MsgId.MsgGomokuRoomSnapshotPush, proto.GomokuRoomSnapshotPush, this.onRoomSnapshotPush, this);
        NetClient.register(proto.MsgId.MsgGomokuMoveResp, proto.GomokuMoveResp, this.onMoveResp, this);
        NetClient.register(proto.MsgId.MsgGomokuMovePush, proto.GomokuMovePush, this.onMovePush, this);
        NetClient.register(proto.MsgId.MsgGomokuResignResp, proto.GomokuResignResp, this.onResignResp, this);
        NetClient.register(proto.MsgId.MsgGomokuDrawOfferResp, proto.GomokuDrawOfferResp, this.onDrawOfferResp, this);
        NetClient.register(proto.MsgId.MsgGomokuDrawOfferPush, proto.GomokuDrawOfferPush, this.onDrawOfferPush, this);
        NetClient.register(proto.MsgId.MsgGomokuDrawRespondResp, proto.GomokuDrawRespondResp, this.onDrawRespondResp, this);
        NetClient.register(proto.MsgId.MsgGomokuDrawResultPush, proto.GomokuDrawResultPush, this.onDrawResultPush, this);
        NetClient.register(proto.MsgId.MsgGomokuPlayerStatusPush, proto.GomokuPlayerStatusPush, this.onPlayerStatusPush, this);
        NetClient.register(proto.MsgId.MsgGomokuGameOverPush, proto.GomokuGameOverPush, this.onGameOverPush, this);

        // 2. 订阅匹配成功进房、断线重连进房及会话重置事件
        EventBus.on<number>(EventConst.MatchSuccessEvent, this.onEnterRoom, this);
        EventBus.on<number>(EventConst.LoginEnterRoomEvent, this.onEnterRoom, this);
        EventBus.on(EventConst.SessionResetEvent, this.onSessionReset, this);
    }

    /** 校验落子合法性并向服务端发送落子请求 */
    public async placeStone(x: number, y: number): Promise<void> {
        // 1. 对局已结束时忽略点击
        if (GomokuModel.isFinished()) {
            return;
        }
        // 2. 非己方回合时提示等待对手
        if (!GomokuModel.isMyTurn()) {
            await ToastManager.show('尚未轮到你落子', ToastKindConst.Info);
            return;
        }
        // 3. 目标交叉点已有棋子时忽略，否则发送落子请求
        if (GomokuModel.getCell(x, y) !== proto.GomokuPieceColor.GomokuPieceNone) {
            return;
        }
        GomokuApi.sendMove(x, y);
    }

    /** 在对局未结束时发送认输请求 */
    public resign(): void {
        // 1. 若对局未结束则发送认输协议
        if (GomokuModel.isFinished()) {
            return;
        }
        GomokuApi.sendResign();
    }

    /** 在对局进行中且无待处理求和时发起求和请求 */
    public offerDraw(): void {
        // 1. 校验对局未结束且当前没有进行中的求和申请
        if (GomokuModel.isFinished() || GomokuModel.getPendingDrawOfferBy() > 0) {
            return;
        }
        // 2. 发送求和协议
        GomokuApi.sendDrawOffer();
    }

    /** 回应对手求和请求并关闭求和弹窗 */
    public respondDraw(accept: boolean): void {
        // 1. 发送同意或拒绝求和协议并关闭求和弹窗
        GomokuApi.sendDrawRespond(accept);
        UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
    }

    /** 清理房间状态与相关弹窗并返回大厅界面 */
    public async returnToLobby(): Promise<void> {
        // 1. 隐藏求和与结算弹窗并清空房间状态模型
        UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
        UIManager.hideWindow(UIWindowConst.GameOverModalUI);
        GomokuModel.clearRoom();
        // 2. 切回大厅主界面
        await LoginCtrl.getInstance().enterLobbyScreen();
    }

    /** 处理全量房间快照推送，恢复棋盘、房聊及待处理求和弹窗 */
    private async onRoomSnapshotPush(snap: proto.GomokuRoomSnapshotPush): Promise<void> {
        // 1. 写入对局快照数据与房间历史聊天记录
        GomokuModel.applySnapshot(snap);
        ChatCtrl.getInstance().applySnapshotChats(snap.recentChats);
        // 2. 确保切换至房间界面并通知界面刷新
        await LoginCtrl.getInstance().enterRoomScreen();
        EventBus.emit(EventConst.RoomUpdatedEvent);
        // 3. 若快照中包含待我方回应的求和请求，则自动弹出求和弹窗
        if (GomokuModel.getIncomingDrawFrom()) {
            await UIManager.showWindow(UIWindowConst.DrawOfferModalUI);
        } else {
            UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
        }
    }

    /** 处理落子响应，失败时展示错误提示 */
    private async onMoveResp(resp: proto.GomokuMoveResp): Promise<void> {
        // 1. 非成功错误码时弹出错误提示
        if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
        }
    }

    /** 处理落子广播推送，更新棋盘并关闭遗留求和弹窗 */
    private onMovePush(push: proto.GomokuMovePush): void {
        // 1. 将新落子写入模型、关闭可能存在的求和弹窗并刷新房间界面
        GomokuModel.applyMove(push);
        UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
        EventBus.emit(EventConst.RoomUpdatedEvent);
    }

    /** 处理认输响应，失败时展示错误提示 */
    private async onResignResp(resp: proto.GomokuResignResp): Promise<void> {
        // 1. 非成功错误码时弹出错误提示
        if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
        }
    }

    /** 处理求和申请响应，更新待回应状态或提示错误 */
    private async onDrawOfferResp(resp: proto.GomokuDrawOfferResp): Promise<void> {
        // 1. 求和申请成功时标记待回应发起人并提示等待对手
        if ((resp.code ?? proto.ErrorCode.ErrOk) === proto.ErrorCode.ErrOk) {
            GomokuModel.setPendingDrawOfferBy(PlayerModel.getPlayer()?.playerId ?? 0);
            EventBus.emit(EventConst.RoomUpdatedEvent);
            await ToastManager.show('求和请求已发出，等待对手回应...', ToastKindConst.Info);
        } else {
            // 2. 失败时弹出错误文案
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
        }
    }

    /** 处理对手发起求和推送并打开求和确认弹窗 */
    private async onDrawOfferPush(push: proto.GomokuDrawOfferPush): Promise<void> {
        // 1. 记录收到求和的对手信息并通知界面刷新
        GomokuModel.setIncomingDrawOffer(
            ProtoCodec.toSafeNumber(push.fromPlayerId),
            push.fromNickname || '',
        );
        EventBus.emit(EventConst.RoomUpdatedEvent);
        // 2. 弹出求和确认对话框
        await UIManager.showWindow(UIWindowConst.DrawOfferModalUI);
    }

    /** 处理求和回应结果响应，失败时弹出错误提示 */
    private async onDrawRespondResp(resp: proto.GomokuDrawRespondResp): Promise<void> {
        // 1. 非成功错误码时展示错误提示
        if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
        }
    }

    /** 处理求和最终结果推送，清空求和状态并提示双方 */
    private async onDrawResultPush(push: proto.GomokuDrawResultPush): Promise<void> {
        // 1. 清除求和状态、关闭弹窗并刷新房间界面
        GomokuModel.clearDrawOffer();
        UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
        EventBus.emit(EventConst.RoomUpdatedEvent);
        // 2. 根据对手是否同意展示对应提示
        await ToastManager.show(
            push.accepted ? '双方协议和棋！' : '对手拒绝了求和请求，对局继续',
            push.accepted ? ToastKindConst.Ok : ToastKindConst.Info,
        );
    }

    /** 处理房间内玩家在线/离线状态变更推送 */
    private async onPlayerStatusPush(push: proto.GomokuPlayerStatusPush): Promise<void> {
        // 1. 解析玩家 ID 与在线状态并更新座位模型
        const pid = ProtoCodec.toSafeNumber(push.playerId);
        const online = Boolean(push.online);
        GomokuModel.updateSeatOnline(pid, online);
        // 2. 刷新界面并弹出对手重连或离线提示
        EventBus.emit(EventConst.RoomUpdatedEvent);
        await ToastManager.show(
            online ? '对手已重连回到棋局' : '对手暂时离线（对局保留，等待重连）',
            ToastKindConst.Info,
        );
    }

    /** 处理对局终局结算推送并弹出结算弹窗 */
    private async onGameOverPush(push: proto.GomokuGameOverPush): Promise<void> {
        // 1. 写入终局结算数据、关闭求和弹窗并刷新房间界面
        GomokuModel.applyGameOver(push);
        UIManager.hideWindow(UIWindowConst.DrawOfferModalUI);
        EventBus.emit(EventConst.RoomUpdatedEvent);
        // 2. 展示终局结算弹窗
        await UIManager.showWindow(UIWindowConst.GameOverModalUI);
    }

    /** 响应进房事件并预初始化空棋盘模型 */
    private onEnterRoom(roomId?: number): void {
        // 1. 预置目标房间号与空棋盘并触发界面刷新
        GomokuModel.prepareEnterRoom(typeof roomId === 'number' ? roomId : 0);
        EventBus.emit(EventConst.RoomUpdatedEvent);
    }

    /** 响应会话重置事件并清空房间数据 */
    private onSessionReset(): void {
        // 1. 重置五子棋房间模型
        GomokuModel.clearRoom();
    }
}
