import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst } from '../../../constant/EventConst';
import { ScreenConst } from '../../../constant/ScreenConst';
import { StorageKeyConst } from '../../../constant/StorageKeyConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { UILayerNameConst } from '../../../constant/UIOrderConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { EventBus } from '../../../core/EventBus';
import { FormatUtil } from '../../../core/FormatUtil';
import { StorageUtil } from '../../../core/StorageUtil';
import { ToastManager } from '../../../core/ToastManager';
import { UIManager } from '../../../core/UIManager';
import { WaitingManager } from '../../../core/WaitingManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { HttpClient } from '../../../net/HttpClient';
import { NetClient } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { ClockCtrl } from '../../clock/ctrl/ClockCtrl';
import { PlayerCtrl } from '../../player/ctrl/PlayerCtrl';
import { LoginApi } from '../api/LoginApi';
import { LoginModel } from '../model/LoginModel';

/**
 * 登录与跨服会话控制器：每条协议与事件一对一绑定独立 onXxx 方法。
 */
export class LoginCtrl {
    private static instance: LoginCtrl | null = null;

    /** 获取登录控制器单例 */
    public static getInstance(): LoginCtrl {
        // 1. 懒加载创建并返回唯一实例
        if (!this.instance) {
            this.instance = new LoginCtrl();
        }
        return this.instance;
    }

    /** 初始化登录相关协议监听与断线事件订阅 */
    public init(): void {
        // 1. 注册账号登录、选服、角色登录及踢线推送协议
        NetClient.register(proto.MsgId.MsgAccountLoginResp, proto.AccountLoginResp, this.onAccountLoginResp, this);
        NetClient.register(proto.MsgId.MsgSectorListResp, proto.SectorListResp, this.onSectorListResp, this);
        NetClient.register(proto.MsgId.MsgPlayerLoginResp, proto.PlayerLoginResp, this.onPlayerLoginResp, this);
        NetClient.register(proto.MsgId.MsgPlayerLoginFinishPush, proto.PlayerLoginFinishPush, this.onPlayerLoginFinishPush, this);
        NetClient.register(proto.MsgId.MsgAccountFailPush, proto.AccountFailPush, this.onAccountFailPush, this);
        NetClient.register(proto.MsgId.MsgAccountLogoutPush, proto.AccountLogoutPush, this.onAccountLogoutPush, this);
        // 2. 订阅网络底层断开事件
        EventBus.on<string>(EventConst.NetDisconnectedEvent, this.onNetDisconnected, this);
    }

    /** 执行完整登录流程：校验输入、持久化、获取网关地址并建立连接 */
    public async login(accountName: string, portalUrl: string): Promise<void> {
        // 1. 校验账号名非空并防止重复并发点击登录
        const trimmedName = accountName.trim();
        if (!trimmedName) {
            await ToastManager.show('请输入账号名', ToastKindConst.Error);
            return;
        }
        if (LoginModel.isLoggingIn()) {
            return;
        }

        // 2. 持久化上次输入的账号与入口地址，并切换为登录中状态
        const trimmedPortal = portalUrl.trim();
        StorageUtil.setString(StorageKeyConst.LastAccountName, trimmedName);
        StorageUtil.setString(StorageKeyConst.LastPortalUrl, trimmedPortal);

        LoginModel.setLoginName(trimmedName);
        LoginModel.setPortalUrl(trimmedPortal);
        LoginModel.setLoggingIn(true);
        EventBus.emit(EventConst.LoginStateChangedEvent);

        // 3. 展示等待遮罩，请求入口拿到 WS 地址后建立连接并发送账号登录包
        await WaitingManager.show(`正在握手并进入 ${ConfigManager.global().defaultSectorName}...`);
        try {
            const wsUrl = await HttpClient.fetchGameWsUrl(trimmedPortal);
            await NetClient.connect(wsUrl);
            LoginApi.sendAccountLogin(trimmedName);
        } catch (err) {
            // 4. 任一步骤异常时复位登录态、关闭等待遮罩并弹出错误提示
            LoginModel.setLoggingIn(false);
            WaitingManager.hide();
            EventBus.emit(EventConst.LoginStateChangedEvent);
            await ToastManager.show(FormatUtil.formatError(err), ToastKindConst.Error);
        }
    }

    /** 主动登出并返回登录界面 */
    public async logout(): Promise<void> {
        // 1. 主动断开网络连接且不触发异常断线事件
        NetClient.disconnect(false);
        // 2. 重置会话并切回登录页面
        await this.returnToLoginScreen();
    }

    /** 切换主界面至大厅视图 */
    public async enterLobbyScreen(): Promise<void> {
        // 1. 更新当前路由状态并关闭所有弹窗与其余主界面
        LoginModel.setScreen(ScreenConst.Lobby);
        UIManager.hideLayerWindows(UILayerNameConst.Modal);
        UIManager.hideLayerWindows(UILayerNameConst.Main, UIWindowConst.LobbyUI);
        // 2. 打开大厅窗口并广播登录状态变化
        await UIManager.showWindow(UIWindowConst.LobbyUI);
        EventBus.emit(EventConst.LoginStateChangedEvent);
    }

    /** 切换主界面至五子棋房间视图 */
    public async enterRoomScreen(): Promise<void> {
        // 1. 更新当前路由状态并关闭所有弹窗与其余主界面
        LoginModel.setScreen(ScreenConst.Room);
        UIManager.hideLayerWindows(UILayerNameConst.Modal);
        UIManager.hideLayerWindows(UILayerNameConst.Main, UIWindowConst.GomokuRoomUI);
        // 2. 打开对局房间窗口并广播登录状态变化
        await UIManager.showWindow(UIWindowConst.GomokuRoomUI);
        EventBus.emit(EventConst.LoginStateChangedEvent);
    }

    /** 重置会话状态并返回登录界面，可选展示错误提示 */
    public async returnToLoginScreen(toastMsg?: string): Promise<void> {
        // 1. 重置登录模型、关闭等待遮罩并派发全局会话重置事件
        LoginModel.reset();
        WaitingManager.hide();
        EventBus.emit(EventConst.SessionResetEvent);
        // 2. 关闭所有弹窗与其他主窗口并重新显示登录窗口
        UIManager.hideLayerWindows(UILayerNameConst.Modal);
        UIManager.hideLayerWindows(UILayerNameConst.Main, UIWindowConst.LoginUI);
        await UIManager.showWindow(UIWindowConst.LoginUI);
        EventBus.emit(EventConst.LoginStateChangedEvent);
        // 3. 若传入了提示文案则弹出错误提示
        if (toastMsg) {
            await ToastManager.show(toastMsg, ToastKindConst.Error);
        }
    }

    /** 处理账号登录成功响应并继续拉取区服列表 */
    private onAccountLoginResp(_resp: proto.AccountLoginResp): void {
        // 1. 账号验证通过后自动发起区服列表请求
        LoginApi.sendSectorList();
    }

    /** 处理区服列表响应并自动登录默认区服 */
    private onSectorListResp(resp: proto.SectorListResp): void {
        // 1. 优先选用列表首个区服，否则回退到全局默认区服 ID 发起角色登录
        const sectorId = resp.sectors?.[0]?.sectorId ?? ConfigManager.global().defaultSectorId;
        LoginApi.sendPlayerLogin(sectorId);
    }

    /** 处理角色登录响应，写入玩家档案并同步逻辑时钟 */
    private async onPlayerLoginResp(resp: proto.PlayerLoginResp): Promise<void> {
        // 1. 若角色登录失败则解除登录中状态并展示错误文案
        if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
            LoginModel.setLoggingIn(false);
            WaitingManager.hide();
            EventBus.emit(EventConst.LoginStateChangedEvent);
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
            return;
        }
        // 2. 登录成功时同步玩家基础档案与服务端逻辑时钟
        PlayerCtrl.getInstance().applyPlayerBrief(resp.player);
        ClockCtrl.getInstance().syncFromServer(ProtoCodec.toSafeNumber(resp.serverTime));
    }

    /** 处理角色登录完成推送，决定进入重连房间或游戏大厅 */
    private async onPlayerLoginFinishPush(push: proto.PlayerLoginFinishPush): Promise<void> {
        // 1. 结束登录中状态并关闭等待遮罩
        LoginModel.setLoggingIn(false);
        WaitingManager.hide();
        // 2. 根据玩家是否处于未结束房间中，决定恢复棋局还是进入大厅
        const roomId = ProtoCodec.toSafeNumber(push.roomId);
        if (push.inRoom && roomId > 0) {
            EventBus.emit(EventConst.LoginEnterRoomEvent, roomId);
            await this.enterRoomScreen();
            await ToastManager.show('检测到未结束五子棋对局，已自动重连恢复棋盘', ToastKindConst.Ok);
        } else {
            await this.enterLobbyScreen();
            await ToastManager.show('欢迎来到清风棋亭！', ToastKindConst.Ok);
        }
    }

    /** 处理账号异常失败推送，断开连接并退回登录页 */
    private async onAccountFailPush(push: proto.AccountFailPush): Promise<void> {
        // 1. 断开网络连接并返回登录页显示失败原因
        NetClient.disconnect(false);
        await this.returnToLoginScreen(push.message || resolveErrorText(push.code));
    }

    /** 处理服务端主动登出/顶号推送，断开连接并退回登录页 */
    private async onAccountLogoutPush(push: proto.AccountLogoutPush): Promise<void> {
        // 1. 断开网络连接并返回登录页提示登出原因
        NetClient.disconnect(false);
        await this.returnToLoginScreen(push.message || '账号已登出');
    }

    /** 处理网络意外断线事件 */
    private async onNetDisconnected(reason?: string): Promise<void> {
        // 1. 提取断线提示文本并判断是否处于已登录界面
        const text = typeof reason === 'string' && reason ? reason : '网络连接已断开';
        const wasLoggedScreen = LoginModel.getScreen() !== ScreenConst.Login;
        // 2. 已登录时返回登录页提示，否则仅恢复登录按钮可交互状态
        if (wasLoggedScreen) {
            await this.returnToLoginScreen(`连接已断开：${text}`);
        } else {
            LoginModel.setLoggingIn(false);
            WaitingManager.hide();
            EventBus.emit(EventConst.LoginStateChangedEvent);
        }
    }
}
