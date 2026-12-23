using System;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Modules.Chat;
using SimpleRustActor.HotUpdate.Modules.Clock;
using SimpleRustActor.HotUpdate.Modules.Gomoku;
using SimpleRustActor.HotUpdate.Modules.Lobby;
using SimpleRustActor.HotUpdate.Modules.Login;
using SimpleRustActor.HotUpdate.Modules.Player;
using SimpleRustActor.HotUpdate.Modules.Rank;
using SimpleRustActor.HotUpdate.Modules.Replay;
using SimpleRustActor.HotUpdate.Modules.Shop;

namespace SimpleRustActor.HotUpdate.Modules
{
    /*
     功能：业务模块与 UI 视图统一注册表（对标 client_unity_xlua/Modules/ModuleRegistry.lua 与 server/game/src/modules/mod.rs），
          集中完成全部 8 个业务窗口注册、9 大模块按依赖顺序初始化与每帧 Tick 驱动。
     */
    public static class ModuleRegistry
    {
        private static readonly Action[] WindowRegistrations =
        {
            () => UIManager.Register<LoginUI>(UIWindowConst.LoginUI),
            () => UIManager.Register<LobbyUI>(UIWindowConst.LobbyUI),
            () => UIManager.Register<GomokuRoomUI>(UIWindowConst.GomokuRoomUI),
            () => UIManager.Register<DrawOfferModalUI>(UIWindowConst.DrawOfferModalUI),
            () => UIManager.Register<GameOverModalUI>(UIWindowConst.GameOverModalUI),
            () => UIManager.Register<ShopModalUI>(UIWindowConst.ShopModalUI),
            () => UIManager.Register<RankModalUI>(UIWindowConst.RankModalUI),
            () => UIManager.Register<ReplayModalUI>(UIWindowConst.ReplayModalUI),
        };

        public static int RegisteredWindowCount => WindowRegistrations.Length;

        public static void InitAll()
        {
            for (int i = 0; i < WindowRegistrations.Length; i++)
            {
                WindowRegistrations[i]();
            }

            ClockCtrl.Init();
            PlayerCtrl.Init();
            LoginCtrl.Init();
            LobbyCtrl.Init();
            ChatCtrl.Init();
            GomokuCtrl.Init();
            ShopCtrl.Init();
            RankCtrl.Init();
            ReplayCtrl.Init();
        }

        public static void TickAll(float dt)
        {
            ClockCtrl.Tick(dt);
        }

        public static void StartEntry()
        {
            LoginCtrl.SwitchScreen(ScreenConst.Login);
        }
    }
}
