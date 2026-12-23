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

        /// <summary>注册全部业务窗口并按依赖顺序初始化所有业务模块</summary>
        public static void InitAll()
        {
            // 1. 依次执行窗口注册委托，向 UIManager 注册全部业务界面与弹窗
            for (int i = 0; i < WindowRegistrations.Length; i++)
            {
                WindowRegistrations[i]();
            }

            // 2. 按基础服务到业务功能的顺序初始化 9 个模块控制器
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

        /// <summary>每帧驱动需要轮询的业务模块逻辑</summary>
        public static void TickAll(float dt)
        {
            // 1. 推进逻辑时钟控制器的帧更新
            ClockCtrl.Tick(dt);
        }

        /// <summary>进入应用初始主界面（登录页）</summary>
        public static void StartEntry()
        {
            // 1. 切换当前主界面路由至登录界面
            LoginCtrl.SwitchScreen(ScreenConst.Login);
        }
    }
}
