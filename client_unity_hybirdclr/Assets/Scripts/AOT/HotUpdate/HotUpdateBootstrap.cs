using System;
using System.Reflection;
using ProtoBuf.Meta;
using SimpleRustActor.AOT.Constant;
using SimpleRustActor.AOT.Core;
using UnityEngine;

namespace SimpleRustActor.AOT.HotUpdate
{
    /*
     功能：HybridCLR 热更新引导器（位于 AOT 层），负责禁用 protobuf-net 运行时 IL Emit、
          加载 HotUpdate 程序集并通过反射拉起 GameApp 的 Start / Update / Shutdown 生命周期。
     */
    public sealed class HotUpdateBootstrap : Singleton<HotUpdateBootstrap>
    {
        private object _gameAppInstance;
        private Action _startDelegate;
        private Action<float> _updateDelegate;
        private Action _shutdownDelegate;
        private bool _started;

        public bool IsStarted => _started;
        public Assembly HotUpdateAssembly { get; private set; }

        /// <summary>全局初始化 protobuf-net IL2CPP 兼容选项（彻底禁用 Reflection.Emit）</summary>
        public static void ConfigureProtobufNetForAot()
        {
            RuntimeTypeModel.Default.AutoCompile = false;
        }

        /// <summary>加载热更程序集并启动 HotUpdate.GameApp</summary>
        public void StartHotUpdate()
        {
            if (_started) return;

            ConfigureProtobufNetForAot();

            bool verifyInEditor = false;
#if UNITY_EDITOR
            verifyInEditor = UnityEditor.EditorPrefs.GetBool(HotUpdateConst.EditorVerifyDllPrefKey, false);
#endif
            HotUpdateAssembly = HotUpdateLoader.Current.LoadHotUpdateAssembly(verifyInEditor);
            BindEntryDelegates(HotUpdateAssembly);

            _started = true;
            _startDelegate?.Invoke();
        }

        /// <summary>每帧驱动 HotUpdate.GameApp.Update(dt)</summary>
        public void Tick(float deltaTime)
        {
            if (!_started) return;
            _updateDelegate?.Invoke(deltaTime);
        }

        /// <summary>应用退出时执行热更侧清理</summary>
        public void Shutdown()
        {
            if (!_started) return;
            _started = false;
            try
            {
                _shutdownDelegate?.Invoke();
            }
            catch (Exception ex)
            {
                Debug.LogError($"[HotUpdateBootstrap] Shutdown 异常: {ex}");
            }
            finally
            {
                _gameAppInstance = null;
                _startDelegate = null;
                _updateDelegate = null;
                _shutdownDelegate = null;
            }
        }

        /// <summary>反射定位 GameApp 入口并缓存强类型委托，避免每帧反射开销</summary>
        public Type ResolveEntryType(Assembly hotUpdateAssembly)
        {
            if (hotUpdateAssembly == null)
            {
                throw new ArgumentNullException(nameof(hotUpdateAssembly));
            }
            Type entryType = hotUpdateAssembly.GetType(HotUpdateConst.HotUpdateEntryTypeName, false);
            if (entryType == null)
            {
                throw new TypeLoadException($"[HotUpdateBootstrap] 未在热更程序集找到入口类: {HotUpdateConst.HotUpdateEntryTypeName}");
            }
            return entryType;
        }

        private void BindEntryDelegates(Assembly hotUpdateAssembly)
        {
            Type entryType = ResolveEntryType(hotUpdateAssembly);
            _gameAppInstance = Activator.CreateInstance(entryType);

            MethodInfo startMethod = entryType.GetMethod(HotUpdateConst.EntryStartMethodName, BindingFlags.Public | BindingFlags.Instance);
            MethodInfo updateMethod = entryType.GetMethod(HotUpdateConst.EntryUpdateMethodName, BindingFlags.Public | BindingFlags.Instance, null, new[] { typeof(float) }, null);
            MethodInfo shutdownMethod = entryType.GetMethod(HotUpdateConst.EntryShutdownMethodName, BindingFlags.Public | BindingFlags.Instance);

            if (startMethod == null || updateMethod == null || shutdownMethod == null)
            {
                throw new MissingMethodException($"[HotUpdateBootstrap] 入口类 {HotUpdateConst.HotUpdateEntryTypeName} 缺少 Start/Update/Shutdown 方法");
            }

            _startDelegate = (Action)Delegate.CreateDelegate(typeof(Action), _gameAppInstance, startMethod);
            _updateDelegate = (Action<float>)Delegate.CreateDelegate(typeof(Action<float>), _gameAppInstance, updateMethod);
            _shutdownDelegate = (Action)Delegate.CreateDelegate(typeof(Action), _gameAppInstance, shutdownMethod);
        }
    }
}
