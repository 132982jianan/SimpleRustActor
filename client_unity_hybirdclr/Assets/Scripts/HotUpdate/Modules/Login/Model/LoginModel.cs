using SimpleRustActor.AOT.Constant;
using SimpleRustActor.AOT.Core;
using SimpleRustActor.HotUpdate.Constant;

namespace SimpleRustActor.HotUpdate.Modules.Login
{
    /*
     功能：登录与会话数据模型，保存当前主界面路由、登录加载态以及持久化的调试账号与 Portal 地址。
     */
    public static class LoginModel
    {
        public static ScreenConst Screen { get; set; } = ScreenConst.Login;
        public static bool Loading { get; set; }
        public static string LoginName { get; private set; } = string.Empty;
        public static string PortalUrl { get; private set; } = NetConst.DefaultPortalUrl;

        public static void Init()
        {
            Screen = ScreenConst.Login;
            Loading = false;
            LoginName = UIRuntimeHelper.GetPref(StorageKeyConst.LastLoginName, string.Empty);
            PortalUrl = UIRuntimeHelper.GetPref(StorageKeyConst.LastPortalUrl, NetConst.DefaultPortalUrl);
            if (string.IsNullOrWhiteSpace(PortalUrl))
            {
                PortalUrl = NetConst.DefaultPortalUrl;
            }
        }

        public static void SaveCredentials(string name, string portal)
        {
            LoginName = name ?? string.Empty;
            PortalUrl = string.IsNullOrWhiteSpace(portal) ? NetConst.DefaultPortalUrl : portal;
            UIRuntimeHelper.SetPref(StorageKeyConst.LastLoginName, LoginName);
            UIRuntimeHelper.SetPref(StorageKeyConst.LastPortalUrl, PortalUrl);
        }
    }
}
