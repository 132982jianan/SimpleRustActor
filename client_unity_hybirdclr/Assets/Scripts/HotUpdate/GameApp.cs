using SimpleRustActor.AOT;
using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Modules;
using SimpleRustActor.HotUpdate.Net;
using UnityEngine;

namespace SimpleRustActor.HotUpdate
{
    /*
     功能：Unity HybridCLR 客户端最外层热更新启动类（由 AOT HotUpdateBootstrap 反射拉起），
          负责统一编排 Luban 配置、protobuf-net 网络层、UI 基础设施、9 大业务模块初始化、每帧驱动与退出清理。
     */
    public sealed class GameApp
    {
        private bool _started;

        public void Start()
        {
            if (_started) return;
            _started = true;

            ConfigManager.Init();
            NetClient.Init();

            GameObject uiRoot = Main.UIRoot;
            UIManager.Init(uiRoot);
            ToastManager.Init(uiRoot);
            WaitingManager.Init(uiRoot);

            ModuleRegistry.InitAll();
            ModuleRegistry.StartEntry();

            Debug.Log("[GameApp] 清风棋亭 Unity HybridCLR + protobuf-net + Luban 模块化客户端启动完成");
        }

        public void Update(float dt)
        {
            if (!_started) return;

            NetClient.Tick(dt);
            ModuleRegistry.TickAll(dt);
            ToastManager.Tick(dt);
            UIManager.Tick(dt);
        }

        public void Shutdown()
        {
            if (!_started) return;
            _started = false;

            UIManager.HideAllWindow();
            ToastManager.Clear();
            WaitingManager.Destroy();

            EventBus.ClearAll();
            NetClient.Disconnect();
        }
    }
}
