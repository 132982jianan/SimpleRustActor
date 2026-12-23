using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Login
{
    /*
     功能：登录与区服上行协议接口封装。
     */
    public static class LoginApi
    {
        /// <summary>发送调试账号登录上行请求</summary>
        public static bool AccountLogin(string loginName, string token = "")
        {
            // 1. 组装账号登录请求并发送到服务端
            return NetClient.Send(new AccountLoginReq
            {
                LoginType = LoginType.LoginDebug,
                LoginName = loginName ?? string.Empty,
                Token = token ?? string.Empty,
            });
        }

        /// <summary>发送获取区服列表的上行请求</summary>
        public static bool GetSectorList()
        {
            // 1. 发送区服列表查询协议
            return NetClient.Send(new SectorListReq());
        }

        /// <summary>发送玩家进入指定区服的上行请求</summary>
        public static bool PlayerLogin(int sectorId)
        {
            // 1. 携带目标区服 ID 发送玩家登录请求
            return NetClient.Send(new PlayerLoginReq
            {
                SectorId = sectorId,
            });
        }
    }
}
