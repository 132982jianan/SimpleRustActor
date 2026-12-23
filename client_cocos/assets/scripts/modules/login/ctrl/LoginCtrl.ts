import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst, EventName } from '../../../constant/EventConst';
import { ScreenConst } from '../../../constant/ScreenConst';
import { StorageKeyConst } from '../../../constant/StorageKeyConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { UILayerNameConst } from '../../../constant/UIOrderConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { EventBus, EventSubscriber } from '../../../core/EventBus';
import { FormatUtil } from '../../../core/FormatUtil';
import { StorageUtil } from '../../../core/StorageUtil';
import { ToastManager } from '../../../core/ToastManager';
import { UIManager } from '../../../core/UIManager';
import { WaitingManager } from '../../../core/WaitingManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { HttpClient } from '../../../net/HttpClient';
import { NetClient, NetMessageRouter } from '../../../net/NetClient';
import { ProtoCodec } from '../../../net/ProtoCodec';
import { proto } from '../../../proto/game_proto';
import { ClockCtrl } from '../../clock/ctrl/ClockCtrl';
import { PlayerCtrl } from '../../player/ctrl/PlayerCtrl';
import { LoginApi } from '../api/LoginApi';
import { LoginModel } from '../model/LoginModel';

/**
 * 登录与跨服会话控制器（纯 async / await 全链路编排，零回调）。
 */
export class LoginCtrl implements NetMessageRouter, EventSubscriber {
    private static instance: LoginCtrl | null = null;

    public static getInstance(): LoginCtrl {
        if (!this.instance) {
            this.instance = new LoginCtrl();
        }
        return this.instance;
    }

    public init(): void {
        NetClient.registerRoute(proto.MsgId.MsgAccountLoginResp, this);
        NetClient.registerRoute(proto.MsgId.MsgSectorListResp, this);
        NetClient.registerRoute(proto.MsgId.MsgPlayerLoginResp, this);
        NetClient.registerRoute(proto.MsgId.MsgPlayerLoginFinishPush, this);
        NetClient.registerRoute(proto.MsgId.MsgAccountFailPush, this);
        NetClient.registerRoute(proto.MsgId.MsgAccountLogoutPush, this);
        EventBus.subscribe(EventConst.NetDisconnectedEvent, this);
    }

    public async login(accountName: string, portalUrl: string): Promise<void> {
        const trimmedName = accountName.trim();
        if (!trimmedName) {
            await ToastManager.show('请输入账号名', ToastKindConst.Error);
            return;
        }
        if (LoginModel.isLoggingIn()) {
            return;
        }

        const trimmedPortal = portalUrl.trim();
        StorageUtil.setString(StorageKeyConst.LastAccountName, trimmedName);
        StorageUtil.setString(StorageKeyConst.LastPortalUrl, trimmedPortal);

        LoginModel.setLoginName(trimmedName);
        LoginModel.setPortalUrl(trimmedPortal);
        LoginModel.setLoggingIn(true);
        EventBus.emit(EventConst.LoginStateChangedEvent);

        await WaitingManager.show(`正在握手并进入 ${ConfigManager.global().defaultSectorName}...`);
        try {
            const wsUrl = await HttpClient.fetchGameWsUrl(trimmedPortal);
            await NetClient.connect(wsUrl);
            LoginApi.sendAccountLogin(trimmedName);
        } catch (err) {
            LoginModel.setLoggingIn(false);
            WaitingManager.hide();
            EventBus.emit(EventConst.LoginStateChangedEvent);
            await ToastManager.show(FormatUtil.formatError(err), ToastKindConst.Error);
        }
    }

    public async logout(): Promise<void> {
        NetClient.disconnect(false);
        await this.returnToLoginScreen();
    }

    public async enterLobbyScreen(): Promise<void> {
        LoginModel.setScreen(ScreenConst.Lobby);
        UIManager.hideLayerWindows(UILayerNameConst.Modal);
        UIManager.hideLayerWindows(UILayerNameConst.Main, UIWindowConst.LobbyUI);
        await UIManager.showWindow(UIWindowConst.LobbyUI);
        EventBus.emit(EventConst.LoginStateChangedEvent);
    }

    public async enterRoomScreen(): Promise<void> {
        LoginModel.setScreen(ScreenConst.Room);
        UIManager.hideLayerWindows(UILayerNameConst.Modal);
        UIManager.hideLayerWindows(UILayerNameConst.Main, UIWindowConst.GomokuRoomUI);
        await UIManager.showWindow(UIWindowConst.GomokuRoomUI);
        EventBus.emit(EventConst.LoginStateChangedEvent);
    }

    public async returnToLoginScreen(toastMsg?: string): Promise<void> {
        LoginModel.reset();
        WaitingManager.hide();
        EventBus.emit(EventConst.SessionResetEvent);
        UIManager.hideLayerWindows(UILayerNameConst.Modal);
        UIManager.hideLayerWindows(UILayerNameConst.Main, UIWindowConst.LoginUI);
        await UIManager.showWindow(UIWindowConst.LoginUI);
        EventBus.emit(EventConst.LoginStateChangedEvent);
        if (toastMsg) {
            await ToastManager.show(toastMsg, ToastKindConst.Error);
        }
    }

    public async onNetMessage(msgId: number, body: Uint8Array): Promise<void> {
        switch (msgId) {
            case proto.MsgId.MsgAccountLoginResp: {
                LoginApi.sendSectorList();
                break;
            }
            case proto.MsgId.MsgSectorListResp: {
                const resp = proto.SectorListResp.decode(body);
                const sectorId = resp.sectors?.[0]?.sectorId ?? ConfigManager.global().defaultSectorId;
                LoginApi.sendPlayerLogin(sectorId);
                break;
            }
            case proto.MsgId.MsgPlayerLoginResp: {
                const resp = proto.PlayerLoginResp.decode(body);
                if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
                    LoginModel.setLoggingIn(false);
                    WaitingManager.hide();
                    EventBus.emit(EventConst.LoginStateChangedEvent);
                    await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
                    return;
                }
                PlayerCtrl.getInstance().applyPlayerBrief(resp.player);
                ClockCtrl.getInstance().syncFromServer(ProtoCodec.toSafeNumber(resp.serverTime));
                break;
            }
            case proto.MsgId.MsgPlayerLoginFinishPush: {
                const push = proto.PlayerLoginFinishPush.decode(body);
                LoginModel.setLoggingIn(false);
                WaitingManager.hide();
                const roomId = ProtoCodec.toSafeNumber(push.roomId);
                if (push.inRoom && roomId > 0) {
                    EventBus.emit(EventConst.LoginEnterRoomEvent, roomId);
                    await this.enterRoomScreen();
                    await ToastManager.show('检测到未结束五子棋对局，已自动重连恢复棋盘', ToastKindConst.Ok);
                } else {
                    await this.enterLobbyScreen();
                    await ToastManager.show('欢迎来到清风棋亭！', ToastKindConst.Ok);
                }
                break;
            }
            case proto.MsgId.MsgAccountFailPush: {
                const push = proto.AccountFailPush.decode(body);
                NetClient.disconnect(false);
                await this.returnToLoginScreen(push.message || resolveErrorText(push.code));
                break;
            }
            case proto.MsgId.MsgAccountLogoutPush: {
                const push = proto.AccountLogoutPush.decode(body);
                NetClient.disconnect(false);
                await this.returnToLoginScreen(push.message || '账号已登出');
                break;
            }
        }
    }

    public async onDomainEvent(eventName: EventName, payload?: unknown): Promise<void> {
        if (eventName !== EventConst.NetDisconnectedEvent) {
            return;
        }
        const reason = typeof payload === 'string' ? payload : '网络连接已断开';
        const wasLoggedScreen = LoginModel.getScreen() !== ScreenConst.Login;
        if (wasLoggedScreen) {
            await this.returnToLoginScreen(`连接已断开：${reason}`);
        } else {
            LoginModel.setLoggingIn(false);
            WaitingManager.hide();
            EventBus.emit(EventConst.LoginStateChangedEvent);
        }
    }
}
