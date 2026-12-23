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

        /// <summary>初始化热更新层配置、网络、UI 底座与全部业务模块并打开入口界面</summary>
        public void Start()
        {
            // 1. 防止重复启动并置位运行标记
            if (_started) return;
            _started = true;

            // 2. 初始化 Luban 配置表与网络通信路由中心
            ConfigManager.Init();
            NetClient.Init();

            // 3. 绑定全局 UI 根节点并初始化窗口、提示条与等待遮罩管理器
            GameObject uiRoot = Main.UIRoot;
            UIManager.Init(uiRoot);
            ToastManager.Init(uiRoot);
            WaitingManager.Init(uiRoot);

            // 4. 注册全部业务模块、进入登录入口并输出启动完成日志
            ModuleRegistry.InitAll();
            ModuleRegistry.StartEntry();

            Debug.Log("[GameApp] 清风棋亭 Unity HybridCLR + protobuf-net + Luban 模块化客户端启动完成");
        }

        /// <summary>每帧依次驱动网络心跳、各业务模块、提示条与活跃 UI 窗口更新</summary>
        public void Update(float dt)
        {
            // 1. 未启动时跳过每帧驱动
            if (!_started) return;

            // 2. 按顺序驱动网络、业务模块、全局 Toast 与活跃窗口 Tick
            NetClient.Tick(dt);
            ModuleRegistry.TickAll(dt);
            ToastManager.Tick(dt);
            UIManager.Tick(dt);
        }

        /// <summary>应用退出时按序销毁全部 UI、清空事件总线并断开网络连接</summary>
        public void Shutdown()
        {
            // 1. 幂等校验并重置运行标记
            if (!_started) return;
            _started = false;

            // 2. 销毁全部业务窗口、提示条与加载遮罩
            UIManager.HideAllWindow();
            ToastManager.Clear();
            WaitingManager.Destroy();

            // 3. 清理全部领域事件订阅并断开底层网络连接
            EventBus.ClearAll();
            NetClient.Disconnect();
        }
    }
}
