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

        /// <summary>重置登录路由状态并从本地偏好存储恢复上次账号与 Portal 地址</summary>
        public static void Init()
        {
            // 1. 复位当前路由为登录页并清除加载态
            Screen = ScreenConst.Login;
            Loading = false;

            // 2. 读取本地持久化的上次登录账号与 Portal 地址，为空时回退默认值
            LoginName = UIRuntimeHelper.GetPref(StorageKeyConst.LastLoginName, string.Empty);
            PortalUrl = UIRuntimeHelper.GetPref(StorageKeyConst.LastPortalUrl, NetConst.DefaultPortalUrl);
            if (string.IsNullOrWhiteSpace(PortalUrl))
            {
                PortalUrl = NetConst.DefaultPortalUrl;
            }
        }

        /// <summary>更新内存中的登录凭据并持久化到本地偏好存储</summary>
        public static void SaveCredentials(string name, string portal)
        {
            // 1. 规范化并写入内存中的账号名与 Portal 地址
            LoginName = name ?? string.Empty;
            PortalUrl = string.IsNullOrWhiteSpace(portal) ? NetConst.DefaultPortalUrl : portal;

            // 2. 将账号名与 Portal 地址持久化到 PlayerPrefs
            UIRuntimeHelper.SetPref(StorageKeyConst.LastLoginName, LoginName);
            UIRuntimeHelper.SetPref(StorageKeyConst.LastPortalUrl, PortalUrl);
        }
    }
}
