using System;
using System.Collections.Generic;
using UnityEngine;

namespace SimpleRustActor
{
    /*
     功能：挂载于 UI Prefab 根节点与列表项模板的轻量控件引用收集器，
          供 Lua 层通过语义 Key 直接获取控件引用，彻底消除层级路径查找硬编码。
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

        /// <summary>懒构建 Key -> Object 运行时查询字典</summary>
        private void EnsureCache()
        {
            // 1. 已构建则直接返回
            if (_cache != null) return;

            // 2. 将序列化条目装填进字典加速运行时查询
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
            // 1. 校验 Key 并确保索引字典就绪
            if (string.IsNullOrEmpty(key)) return null;
            EnsureCache();

            // 2. 返回命中对象
            return _cache.TryGetValue(key, out UnityEngine.Object obj) ? obj : null;
        }

        /// <summary>按语义 Key 获取关联的 GameObject</summary>
        public GameObject GetGameObject(string key)
        {
            // 1. 读取原始引用并兼容 GameObject 与 Component 两种绑定形态
            UnityEngine.Object obj = Get(key);
            if (obj is GameObject go) return go;
            if (obj is Component comp) return comp.gameObject;
            return null;
        }

        /// <summary>按语义 Key 获取关联的 Transform</summary>
        public Transform GetTransform(string key)
        {
            // 1. 读取原始引用并统一提取 Transform
            UnityEngine.Object obj = Get(key);
            if (obj is Transform tf) return tf;
            if (obj is Component comp) return comp.transform;
            if (obj is GameObject go) return go.transform;
            return null;
        }

        /// <summary>按语义 Key 与组件类型获取指定组件实例</summary>
        public Component GetComponentByKey(string key, Type compType)
        {
            // 1. 校验引用与目标类型
            UnityEngine.Object obj = Get(key);
            if (obj == null || compType == null) return null;

            // 2. 直接命中目标类型时零开销返回，否则通过宿主节点 GetComponent
            if (compType.IsInstanceOfType(obj)) return obj as Component;
            if (obj is GameObject go) return go.GetComponent(compType);
            if (obj is Component comp) return comp.GetComponent(compType);
            return null;
        }

#if UNITY_EDITOR
        /// <summary>Editor 专用：清空序列化引用列表</summary>
        public void ClearEntries()
        {
            // 1. 清空序列化列表并重置运行时查询缓存
            entries.Clear();
            _cache = null;
        }

        /// <summary>Editor 专用：新增或覆盖指定 Key 的控件引用</summary>
        public void SetEntry(string key, UnityEngine.Object target)
        {
            // 1. 过滤空参数
            if (string.IsNullOrEmpty(key) || target == null) return;

            // 2. 命中已有 Key 时覆盖更新
            for (int i = 0; i < entries.Count; i++)
            {
                if (entries[i].key == key)
                {
                    entries[i] = new ReferenceEntry { key = key, target = target };
                    _cache = null;
                    return;
                }
            }

            // 3. 追加新条目并重置运行期缓存
            entries.Add(new ReferenceEntry { key = key, target = target });
            _cache = null;
        }
#endif
    }
}
