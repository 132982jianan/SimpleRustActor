using System;
using System.Collections;
using UnityEngine;

namespace SimpleRustActor
{
    /*
     功能：统一资源加载器，负责从 Assets/Resources 同步或异步加载并实例化 Prefab，同时自动补齐中文字体。
     */
    public class ResourceLoader : MonoSingleton<ResourceLoader>
    {
        /// <summary>同步加载并实例化指定路径的 Prefab</summary>
        public GameObject LoadAndInstantiate(string resourcePath)
        {
            // 1. 从 Resources 目录加载原始 Prefab 资产
            GameObject loaded = Load<GameObject>(resourcePath);
            if (loaded == null)
            {
                Debug.LogError($"[ResourceLoader] 未找到资源: {resourcePath}");
                return null;
            }

            // 2. 实例化对象并保持干净节点名，自动补齐中文字体
            GameObject instance = Instantiate(loaded);
            instance.name = loaded.name;
            FontManager.ApplyFallbackFont(instance);
            return instance;
        }

        /// <summary>异步加载并实例化指定路径的 Prefab</summary>
        public void LoadAndInstantiateAsync(string resourcePath, Action<GameObject> onInstantiated)
        {
            // 1. 启动异步加载协程
            StartCoroutine(LoadAndInstantiateCoroutine(resourcePath, onInstantiated));
        }

        /// <summary>直接从 Resources 目录加载指定类型资产</summary>
        public T Load<T>(string resourcePath) where T : UnityEngine.Object
        {
            // 1. 调用 Unity Resources.Load 同步加载指定类型资源
            return Resources.Load<T>(resourcePath);
        }

        /// <summary>异步加载 Prefab 并完成实例化、字体兜底与回调派发的协程</summary>
        private IEnumerator LoadAndInstantiateCoroutine(string resourcePath, Action<GameObject> onInstantiated)
        {
            // 1. 发起异步加载请求并等待完成
            ResourceRequest req = Resources.LoadAsync<GameObject>(resourcePath);
            yield return req;

            // 2. 实例化对象、补齐中文字体并派发回调
            var loaded = req.asset as GameObject;
            if (loaded != null)
            {
                GameObject instance = Instantiate(loaded);
                instance.name = loaded.name;
                FontManager.ApplyFallbackFont(instance);
                onInstantiated?.Invoke(instance);
            }
            else
            {
                Debug.LogError($"[ResourceLoader] 异步未找到资源: {resourcePath}");
                onInstantiated?.Invoke(null);
            }
        }
    }
}
