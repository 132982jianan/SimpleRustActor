using System;
using System.Collections.Generic;
using SimpleRustActor.AOT.Core;
using SimpleRustActor.HotUpdate.Constant;
using UnityEngine;

namespace SimpleRustActor.HotUpdate.Core
{
    /*
     功能：UI 窗口管理器，负责注册纯 C# UI 类工厂、实例化 Resources/*.prefab、维护 Canvas sortingOrder 层级栈与统一生命周期驱动。
     */
    public static class UIManager
    {
        private static GameObject _uiRoot;
        private static int _seqIndex = UIOrderConst.MainBase;
        private static int _modalSeqIndex = UIOrderConst.ModalBase;

        private static readonly Dictionary<string, BaseUI> ActiveWindows = new Dictionary<string, BaseUI>();
        private static readonly Dictionary<string, Func<BaseUI>> WindowFactories = new Dictionary<string, Func<BaseUI>>();
        private static readonly List<BaseUI> TickSnapshot = new List<BaseUI>(16);

        public static int RegisteredCount => WindowFactories.Count;

        public static void Init(GameObject uiRoot)
        {
            _uiRoot = uiRoot;
            _seqIndex = UIOrderConst.MainBase;
            _modalSeqIndex = UIOrderConst.ModalBase;
            ActiveWindows.Clear();
        }

        public static void Register<T>(string windowName) where T : BaseUI, new()
        {
            WindowFactories[windowName] = () => new T();
        }

        public static void Tick(float dt)
        {
            if (ActiveWindows.Count == 0) return;
            TickSnapshot.Clear();
            foreach (var kv in ActiveWindows)
            {
                TickSnapshot.Add(kv.Value);
            }
            for (int i = 0; i < TickSnapshot.Count; i++)
            {
                TickSnapshot[i].OnUpdate(dt);
            }
        }

        public static BaseUI ShowWindow(string name, object args = null, int explicitOrder = 0, bool isModal = false)
        {
            if (ActiveWindows.TryGetValue(name, out BaseUI existing) && existing.GameObject != null)
            {
                existing.SetSortingOrder(NextOrder(explicitOrder, isModal));
                existing.OnShow(args);
                return existing;
            }

            if (!WindowFactories.TryGetValue(name, out Func<BaseUI> factory))
            {
                Debug.LogError($"[UIManager] 未注册的窗口类: {name}");
                return null;
            }

            GameObject go = ResourceLoader.Instance.LoadAndInstantiate(name);
            if (go == null) return null;

            if (_uiRoot != null)
            {
                go.transform.SetParent(_uiRoot.transform, false);
            }

            BaseUI instance = factory();
            instance.BindHost(name, go);
            ActiveWindows[name] = instance;
            instance.SetSortingOrder(NextOrder(explicitOrder, isModal));

            instance.OnInit();
            instance.OnShow(args);
            return instance;
        }

        public static BaseUI ShowModal(string name, object args = null, int explicitOrder = 0)
        {
            return ShowWindow(name, args, explicitOrder, true);
        }

        public static BaseUI GetWindow(string name)
        {
            return ActiveWindows.TryGetValue(name, out BaseUI win) ? win : null;
        }

        public static void HideWindow(string name)
        {
            if (!ActiveWindows.TryGetValue(name, out BaseUI instance)) return;
            ActiveWindows.Remove(name);

            GameObject go = instance.GameObject;
            instance.OnDestroy();
            if (go != null)
            {
                UnityEngine.Object.Destroy(go);
            }
        }

        public static void HideAllWindow()
        {
            var keys = new List<string>(ActiveWindows.Keys);
            for (int i = 0; i < keys.Count; i++)
            {
                HideWindow(keys[i]);
            }
            _seqIndex = UIOrderConst.MainBase;
            _modalSeqIndex = UIOrderConst.ModalBase;
        }

        private static int NextOrder(int explicitOrder, bool isModal)
        {
            if (explicitOrder > 0) return explicitOrder;
            if (isModal) return ++_modalSeqIndex;
            return ++_seqIndex;
        }
    }
}
