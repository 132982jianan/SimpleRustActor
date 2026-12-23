using System;
using System.Collections.Generic;
using UnityEngine;

namespace SimpleRustActor.AOT.Core
{
    /*
     功能：挂载于 UI Prefab 根节点与列表项模板的轻量控件引用收集器（位于 AOT 层），
          供 HotUpdate 层通过强类型泛型 Get<T>(key) 与常量 Key 直接获取控件引用，消除层级路径硬编码。
     */
    [DisallowMultipleComponent]
    public class UIReferenceCollector : MonoBehaviour
    {
        [Serializable]
        public struct ReferenceEntry
        {
            public string key;
            public UnityEngine.Object target;
        }

        [SerializeField]
        private List<ReferenceEntry> entries = new List<ReferenceEntry>();

        private Dictionary<string, UnityEngine.Object> _cache;

        private void EnsureCache()
        {
            if (_cache != null) return;

            _cache = new Dictionary<string, UnityEngine.Object>(entries.Count);
            for (int i = 0; i < entries.Count; i++)
            {
                var e = entries[i];
                if (!string.IsNullOrEmpty(e.key) && e.target != null)
                {
                    _cache[e.key] = e.target;
                }
            }
        }

        /// <summary>按语义 Key 获取绑定的 UnityEngine.Object 引用</summary>
        public UnityEngine.Object Get(string key)
        {
            if (string.IsNullOrEmpty(key)) return null;
            EnsureCache();
            return _cache.TryGetValue(key, out UnityEngine.Object obj) ? obj : null;
        }

        /// <summary>按语义 Key 获取强类型组件实例</summary>
        public T Get<T>(string key) where T : Component
        {
            UnityEngine.Object obj = Get(key);
            if (obj == null) return null;
            if (obj is T typed) return typed;
            if (obj is GameObject go) return go.GetComponent<T>();
            if (obj is Component comp) return comp.GetComponent<T>();
            return null;
        }

        /// <summary>按语义 Key 获取关联的 GameObject</summary>
        public GameObject GetGameObject(string key)
        {
            UnityEngine.Object obj = Get(key);
            if (obj is GameObject go) return go;
            if (obj is Component comp) return comp.gameObject;
            return null;
        }

        /// <summary>按语义 Key 获取关联的 Transform</summary>
        public Transform GetTransform(string key)
        {
            UnityEngine.Object obj = Get(key);
            if (obj is Transform tf) return tf;
            if (obj is Component comp) return comp.transform;
            if (obj is GameObject go) return go.transform;
            return null;
        }

#if UNITY_EDITOR
        /// <summary>Editor 专用：清空序列化引用列表</summary>
        public void ClearEntries()
        {
            entries.Clear();
            _cache = null;
        }

        /// <summary>Editor 专用：新增或覆盖指定 Key 的控件引用</summary>
        public void SetEntry(string key, UnityEngine.Object target)
        {
            if (string.IsNullOrEmpty(key) || target == null) return;

            for (int i = 0; i < entries.Count; i++)
            {
                if (entries[i].key == key)
                {
                    entries[i] = new ReferenceEntry { key = key, target = target };
                    _cache = null;
                    return;
                }
            }

            entries.Add(new ReferenceEntry { key = key, target = target });
            _cache = null;
        }
#endif
    }
}
