using SimpleRustActor.AOT.Constant;
using SimpleRustActor.AOT.Core;
using SimpleRustActor.AOT.Network;
using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Modules.Clock;
using SimpleRustActor.HotUpdate.Modules.Player;
using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Login
{
    /*
     功能：登录与会话控制器，负责 Portal HTTP 寻址、加密握手登录、区服进入、互踢登出与主界面路由切换。
     */
    public static class LoginCtrl
    {
        public static void Init()
        {
            LoginModel.Init();

            EventBus.On<string>(EventConst.NetDisconnectedEvent, OnEventNetDisconnected);

            NetClient.AddMsgListener<AccountLoginResp>(OnMsgAccountLoginResp);
            NetClient.AddMsgListener<SectorListResp>(OnMsgSectorListResp);
            NetClient.AddMsgListener<PlayerLoginResp>(OnMsgPlayerLoginResp);
            NetClient.AddMsgListener<PlayerLoginFinishPush>(OnMsgPlayerLoginFinishPush);
            NetClient.AddMsgListener<AccountFailPush>(OnMsgAccountFailPush);
            NetClient.AddMsgListener<AccountLogoutPush>(OnMsgAccountLogoutPush);
        }

        public static void FinishLoading()
        {
            LoginModel.Loading = false;
            WaitingManager.Hide();
            EventBus.Emit(EventConst.LoginStateChangedEvent);
        }

        public static void SwitchScreen(ScreenConst target)
        {
            LoginModel.Screen = target;
            UIManager.HideAllWindow();

            switch (target)
            {
                case ScreenConst.Login:
                    UIManager.ShowWindow(UIWindowConst.LoginUI);
                    break;
                case ScreenConst.Lobby:
                    UIManager.ShowWindow(UIWindowConst.LobbyUI);
                    break;
                case ScreenConst.Room:
                    UIManager.ShowWindow(UIWindowConst.GomokuRoomUI);
                    break;
            }
        }

        public static void Login(string name, string customPortal)
        {
            string trimmed = FormatUtil.Trim(name);
            if (string.IsNullOrEmpty(trimmed))
            {
                ToastManager.Show("请输入账号名", ToastKindConst.Error);
                return;
            }

            string portal = FormatUtil.Trim(customPortal);
            if (string.IsNullOrEmpty(portal))
            {
                portal = NetConst.DefaultPortalUrl;
            }
            portal = portal.TrimEnd('/');

            LoginModel.SaveCredentials(trimmed, portal);

            string sectorName = ConfigManager.Global?.DefaultSectorName ?? GameConst.FallbackSectorName;
            LoginModel.Loading = true;
            WaitingManager.Show($"正在握手并进入 {sectorName}...");
            EventBus.Emit(EventConst.LoginStateChangedEvent);

            HttpManager.Instance.Get(
                portal + NetConst.PortalGamePath,
                json =>
                {
                    string wsUrl = UIRuntimeHelper.ParsePortalGameWsUrl(json);
                    if (string.IsNullOrEmpty(wsUrl))
                    {
                        FinishLoading();
                        ToastManager.Show("集群尚未就绪（Portal 未返回可用 Game 节点）", ToastKindConst.Error);
                        return;
                    }

                    NetClient.Connect(wsUrl, () => LoginApi.AccountLogin(trimmed));
                },
                errMsg =>
                {
                    FinishLoading();
                    ToastManager.Show(string.IsNullOrEmpty(errMsg) ? "请求 Portal 失败" : errMsg, ToastKindConst.Error);
                });
        }

        public static void Logout()
        {
            NetClient.Disconnect();
            EventBus.Emit(EventConst.SessionResetEvent);
            SwitchScreen(ScreenConst.Login);
        }

        private static void OnEventNetDisconnected(string reason)
        {
            FinishLoading();
            EventBus.Emit(EventConst.SessionResetEvent);

            if (LoginModel.Screen != ScreenConst.Login)
            {
                SwitchScreen(ScreenConst.Login);
            }
            ToastManager.Show($"连接已断开：{reason ?? string.Empty}", ToastKindConst.Error);
        }

        private static void OnMsgAccountLoginResp(AccountLoginResp _)
        {
            LoginApi.GetSectorList();
        }

        private static void OnMsgSectorListResp(SectorListResp resp)
        {
            int fallbackSectorId = ConfigManager.Global?.DefaultSectorId ?? GameConst.FallbackSectorId;
            int sectorId = (resp.Sectors != null && resp.Sectors.Count > 0 && resp.Sectors[0].SectorId > 0)
                ? resp.Sectors[0].SectorId
                : fallbackSectorId;
            LoginApi.PlayerLogin(sectorId);
        }

        private static void OnMsgPlayerLoginResp(PlayerLoginResp resp)
        {
            if (resp.Code != ErrorCode.ErrOk)
            {
                FinishLoading();
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
                return;
            }

            PlayerCtrl.UpdateBrief(resp.Player);
            ClockCtrl.Sync(resp.ServerTime);
        }

        private static void OnMsgPlayerLoginFinishPush(PlayerLoginFinishPush push)
        {
            FinishLoading();

            if (push.InRoom && push.RoomId > 0)
            {
                EventBus.Emit(EventConst.LoginEnterRoomEvent, push.RoomId);
                ToastManager.Show("检测到未结束五子棋对局，已自动重连恢复棋盘", ToastKindConst.Ok);
            }
            else
            {
                SwitchScreen(ScreenConst.Lobby);
                ToastManager.Show("欢迎来到清风棋亭！", ToastKindConst.Ok);
            }
        }

        private static void OnMsgAccountFailPush(AccountFailPush push)
        {
            FinishLoading();
            string msg = !string.IsNullOrEmpty(push.Message) ? push.Message : ErrorText.Get(push.Code);
            ToastManager.Show(msg, ToastKindConst.Error);
            NetClient.Disconnect();
        }

        private static void OnMsgAccountLogoutPush(AccountLogoutPush push)
        {
            FinishLoading();
            NetClient.Disconnect();
            EventBus.Emit(EventConst.SessionResetEvent);

            SwitchScreen(ScreenConst.Login);
            string msg = !string.IsNullOrEmpty(push.Message) ? push.Message : "账号已登出";
            ToastManager.Show(msg, ToastKindConst.Error);
        }
    }
}
