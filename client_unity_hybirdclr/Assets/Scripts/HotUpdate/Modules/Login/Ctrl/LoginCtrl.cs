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
        /// <summary>初始化登录数据模型并注册断线与全部登录流程协议监听</summary>
        public static void Init()
        {
            // 1. 加载本地持久化的登录凭据与初始路由状态
            LoginModel.Init();

            // 2. 订阅网络断开领域事件
            EventBus.On<string>(EventConst.NetDisconnectedEvent, OnEventNetDisconnected);

            // 3. 注册账号登录、区服列表、玩家登录及异常登出等下行消息监听
            NetClient.AddMsgListener<AccountLoginResp>(OnMsgAccountLoginResp);
            NetClient.AddMsgListener<SectorListResp>(OnMsgSectorListResp);
            NetClient.AddMsgListener<PlayerLoginResp>(OnMsgPlayerLoginResp);
            NetClient.AddMsgListener<PlayerLoginFinishPush>(OnMsgPlayerLoginFinishPush);
            NetClient.AddMsgListener<AccountFailPush>(OnMsgAccountFailPush);
            NetClient.AddMsgListener<AccountLogoutPush>(OnMsgAccountLogoutPush);
        }

        /// <summary>结束登录加载态、关闭等待遮罩并通知界面刷新</summary>
        public static void FinishLoading()
        {
            // 1. 清除加载标志并隐藏全局等待遮罩
            LoginModel.Loading = false;
            WaitingManager.Hide();

            // 2. 派发登录状态变更事件恢复按钮可交互性
            EventBus.Emit(EventConst.LoginStateChangedEvent);
        }

        /// <summary>切换主界面路由并展示对应的根窗口</summary>
        public static void SwitchScreen(ScreenConst target)
        {
            // 1. 记录目标屏幕路由并关闭当前所有已打开窗口
            LoginModel.Screen = target;
            UIManager.HideAllWindow();

            // 2. 按目标路由枚举打开对应主界面窗口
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

        /// <summary>校验输入后通过 Portal 寻址游戏节点并建立加密长连接发起账号登录</summary>
        public static void Login(string name, string customPortal)
        {
            // 1. 校验并裁剪账号名，为空时弹窗提示并终止流程
            string trimmed = FormatUtil.Trim(name);
            if (string.IsNullOrEmpty(trimmed))
            {
                ToastManager.Show("请输入账号名", ToastKindConst.Error);
                return;
            }

            // 2. 规范化 Portal 地址并持久化保存账号与地址
            string portal = FormatUtil.Trim(customPortal);
            if (string.IsNullOrEmpty(portal))
            {
                portal = NetConst.DefaultPortalUrl;
            }
            portal = portal.TrimEnd('/');

            LoginModel.SaveCredentials(trimmed, portal);

            // 3. 进入加载态、显示等待遮罩并通知登录界面更新状态
            string sectorName = ConfigManager.Global?.DefaultSectorName ?? GameConst.FallbackSectorName;
            LoginModel.Loading = true;
            WaitingManager.Show($"正在握手并进入 {sectorName}...");
            EventBus.Emit(EventConst.LoginStateChangedEvent);

            // 4. 请求 Portal 获取可用 Game 节点的 WebSocket 地址，成功后建立连接并发送账号登录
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

        /// <summary>主动登出当前账号，断开连接、清理会话并回到登录页</summary>
        public static void Logout()
        {
            // 1. 主动断开底层网络连接
            NetClient.Disconnect();

            // 2. 派发会话重置事件通知所有业务模块清空缓存
            EventBus.Emit(EventConst.SessionResetEvent);

            // 3. 切回登录界面
            SwitchScreen(ScreenConst.Login);
        }

        /// <summary>处理网络断开事件，重置会话状态并返回登录界面提示断线原因</summary>
        private static void OnEventNetDisconnected(string reason)
        {
            // 1. 结束加载态并派发会话重置事件
            FinishLoading();
            EventBus.Emit(EventConst.SessionResetEvent);

            // 2. 若当前不在登录页则自动切回登录页
            if (LoginModel.Screen != ScreenConst.Login)
            {
                SwitchScreen(ScreenConst.Login);
            }

            // 3. 弹出断开连接原因提示
            ToastManager.Show($"连接已断开：{reason ?? string.Empty}", ToastKindConst.Error);
        }

        /// <summary>处理账号登录响应，继续拉取可用区服列表</summary>
        private static void OnMsgAccountLoginResp(AccountLoginResp _)
        {
            // 1. 账号校验通过后请求区服列表
            LoginApi.GetSectorList();
        }

        /// <summary>处理区服列表响应，选择首个有效区服发起玩家角色登录</summary>
        private static void OnMsgSectorListResp(SectorListResp resp)
        {
            // 1. 从返回列表选取首个有效区服 ID，缺省时回退到默认配置区服
            int fallbackSectorId = ConfigManager.Global?.DefaultSectorId ?? GameConst.FallbackSectorId;
            int sectorId = (resp.Sectors != null && resp.Sectors.Count > 0 && resp.Sectors[0].SectorId > 0)
                ? resp.Sectors[0].SectorId
                : fallbackSectorId;

            // 2. 发起玩家登录进入该区服
            LoginApi.PlayerLogin(sectorId);
        }

        /// <summary>处理玩家登录响应，写入玩家档案并同步逻辑时钟</summary>
        private static void OnMsgPlayerLoginResp(PlayerLoginResp resp)
        {
            // 1. 校验响应错误码，失败时结束加载并弹出错误提示
            if (resp.Code != ErrorCode.ErrOk)
            {
                FinishLoading();
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
                return;
            }

            // 2. 写入玩家档案摘要并校准服务端逻辑时钟
            PlayerCtrl.UpdateBrief(resp.Player);
            ClockCtrl.Sync(resp.ServerTime);
        }

        /// <summary>处理玩家登录完成推送，根据是否处于对局中决定重连房间或进入大厅</summary>
        private static void OnMsgPlayerLoginFinishPush(PlayerLoginFinishPush push)
        {
            // 1. 结束登录加载态
            FinishLoading();

            // 2. 若存在未结束房间则派发进入房间事件自动重连，否则切入大厅并欢迎提示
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

        /// <summary>处理账号鉴权失败推送，展示原因并断开连接</summary>
        private static void OnMsgAccountFailPush(AccountFailPush push)
        {
            // 1. 结束加载态并提取错误文案弹出提示
            FinishLoading();
            string msg = !string.IsNullOrEmpty(push.Message) ? push.Message : ErrorText.Get(push.Code);
            ToastManager.Show(msg, ToastKindConst.Error);

            // 2. 主动断开网络连接
            NetClient.Disconnect();
        }

        /// <summary>处理服务端下推的账号登出或互踢通知，清理会话并返回登录页</summary>
        private static void OnMsgAccountLogoutPush(AccountLogoutPush push)
        {
            // 1. 结束加载态、断开连接并派发会话重置事件
            FinishLoading();
            NetClient.Disconnect();
            EventBus.Emit(EventConst.SessionResetEvent);

            // 2. 切回登录页并弹出登出或互踢原因提示
            SwitchScreen(ScreenConst.Login);
            string msg = !string.IsNullOrEmpty(push.Message) ? push.Message : "账号已登出";
            ToastManager.Show(msg, ToastKindConst.Error);
        }
    }
}
