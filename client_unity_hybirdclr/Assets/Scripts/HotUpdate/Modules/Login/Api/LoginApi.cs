using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Login
{
    /*
     功能：登录与区服上行协议接口封装。
     */
    public static class LoginApi
    {
        public static bool AccountLogin(string loginName, string token = "")
        {
            return NetClient.Send(new AccountLoginReq
            {
                LoginType = LoginType.LoginDebug,
                LoginName = loginName ?? string.Empty,
                Token = token ?? string.Empty,
            });
        }

        public static bool GetSectorList()
        {
            return NetClient.Send(new SectorListReq());
        }

        public static bool PlayerLogin(int sectorId)
        {
            return NetClient.Send(new PlayerLoginReq
            {
                SectorId = sectorId,
            });
        }
    }
}
