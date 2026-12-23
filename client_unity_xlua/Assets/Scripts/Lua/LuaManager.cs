using System;
using System.IO;
using UnityEngine;
using XLua;

namespace SimpleRustActor
{
    /*
     功能：xLua LuaEnv 生命周期管理器，负责注册内置 lua-protobuf 模块、自定义脚本加载器、二进制协议读取与帧驱动。
     */
    public class LuaManager : MonoSingleton<LuaManager>
    {
        private LuaEnv _luaEnv;
        private Action<float> _luaUpdate;
        private Action _luaShutdown;
        private float _lastGcTime;
        private const float GcInterval = 1.0f;

        public LuaEnv Env => _luaEnv;

        public static string LuaRootDir
        {
            get
            {
#if UNITY_EDITOR
                return Path.Combine(Application.dataPath, "LuaScripts");
#else
                return Path.Combine(Application.streamingAssetsPath, "LuaScripts");
#endif
            }
        }

        /// <summary>初始化单例并创建 LuaEnv</summary>
        protected override void Awake()
        {
            // 1. 完成基类单例初始化
            base.Awake();

            // 2. 创建并配置 LuaEnv 运行环境
            InitLuaEnv();
        }

        /// <summary>初始化 LuaEnv，注册 lua-protobuf 内置库与自定义文件加载器</summary>
        private void InitLuaEnv()
        {
            // 1. 幂等校验，避免重复创建虚拟机
            if (_luaEnv != null) return;

            // 2. 创建 Lua 5.3 虚拟机并注册 starwing/lua-protobuf 全部子库
            _luaEnv = new LuaEnv();
            _luaEnv.AddBuildin("pb", XLua.LuaDLL.Lua.LoadLuaProtobuf);
            _luaEnv.AddBuildin("pb.io", XLua.LuaDLL.Lua.LoadLuaProtobufIo);
            _luaEnv.AddBuildin("pb.conv", XLua.LuaDLL.Lua.LoadLuaProtobufConv);
            _luaEnv.AddBuildin("pb.buffer", XLua.LuaDLL.Lua.LoadLuaProtobufBuffer);
            _luaEnv.AddBuildin("pb.slice", XLua.LuaDLL.Lua.LoadLuaProtobufSlice);

            // 3. 注册自定义 Loader（Editor 直读 Assets/LuaScripts，打包后读 StreamingAssets/LuaScripts）
            _luaEnv.AddLoader(CustomLuaLoader);
        }

        /// <summary>执行 main.lua 并绑定全局帧更新与停机委托</summary>
        public void StartMain()
        {
            // 1. 确保 LuaEnv 已初始化
            InitLuaEnv();

            // 2. 加载并执行最外层 Lua 启动类 GameApp
            _luaEnv.DoString("require('main')", "Bootstrap");

            // 3. 获取主循环与退出清理回调委托
            _luaUpdate = _luaEnv.Global.Get<Action<float>>("OnLuaUpdate");
            _luaShutdown = _luaEnv.Global.Get<Action>("OnLuaShutdown");
        }

        /// <summary>读取 Lua 脚本根目录下的二进制文件（如 Proto/game_proto.pb.bytes）</summary>
        public byte[] ReadBinaryFile(string relativePath)
        {
            // 1. 规范化相对路径并拼接完整磁盘路径
            string normalized = relativePath.Replace('\\', '/').TrimStart('/');
            string fullPath = Path.Combine(LuaRootDir, normalized);

            // 2. 校验文件存在并返回原始字节数组
            if (!File.Exists(fullPath))
            {
                Debug.LogError($"[LuaManager] 未找到二进制文件: {fullPath}");
                return null;
            }
            return File.ReadAllBytes(fullPath);
        }

        /// <summary>将 Lua require 模块名解析为对应 .lua 文件字节</summary>
        private byte[] CustomLuaLoader(ref string filepath)
        {
            // 1. 将点分模块名转换为相对文件路径
            string rel = filepath.Replace('.', '/') + ".lua";
            string fullPath = Path.Combine(LuaRootDir, rel);

            // 2. 命中后返回 UTF-8 文件内容供 Lua 加载
            if (File.Exists(fullPath))
            {
                filepath = fullPath;
                return File.ReadAllBytes(fullPath);
            }
            return null;
        }

        /// <summary>驱动 Lua 每帧逻辑并周期执行 LuaEnv GC Tick</summary>
        private void Update()
        {
            // 1. 虚拟机未就绪时直接跳过
            if (_luaEnv == null) return;

            // 2. 派发每帧更新给 Lua 启动类 GameApp
            try
            {
                _luaUpdate?.Invoke(Time.deltaTime);
            }
            catch (Exception ex)
            {
                Debug.LogError($"[LuaManager] OnLuaUpdate 异常: {ex}");
            }

            // 3. 按固定间隔推进 xLua 委托回收 Tick
            if (Time.time - _lastGcTime >= GcInterval)
            {
                _luaEnv.Tick();
                _lastGcTime = Time.time;
            }
        }

        /// <summary>按安全顺序停机 Lua 业务、断开网络并销毁 LuaEnv</summary>
        private void ShutdownLua()
        {
            // 1. 幂等校验
            if (_luaEnv == null) return;

            // 2. 通知 Lua 层销毁全部 UI 并清理事件监听
            try
            {
                _luaShutdown?.Invoke();
            }
            catch (Exception ex)
            {
                Debug.LogWarning($"[LuaManager] OnLuaShutdown 异常: {ex.Message}");
            }

            // 3. 置空 C# 持有的 Lua 委托并断开 WebSocket 防止回调残留
            _luaUpdate = null;
            _luaShutdown = null;
            if (WebSocketManager.Instance != null)
            {
                WebSocketManager.Instance.Disconnect();
            }

            // 4. 释放 LuaEnv 虚拟机资源
            try
            {
                _luaEnv.Dispose();
            }
            catch (Exception ex)
            {
                Debug.LogWarning($"[LuaManager] LuaEnv Dispose 警告: {ex.Message}");
            }
            _luaEnv = null;
        }

        /// <summary>应用退出时安全停机 Lua 虚拟机并执行基类退出逻辑</summary>
        protected override void OnApplicationQuit()
        {
            // 1. 停机并释放 LuaEnv 与关联委托
            ShutdownLua();

            // 2. 通知基类标记应用退出状态
            base.OnApplicationQuit();
        }

        /// <summary>组件销毁时兜底停机 Lua 虚拟机</summary>
        private void OnDestroy()
        {
            // 1. 确保 LuaEnv 已安全清理释放
            ShutdownLua();
        }
    }
}
