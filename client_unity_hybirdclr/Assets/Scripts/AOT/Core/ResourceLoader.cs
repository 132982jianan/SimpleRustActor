using System;
using System.Collections;
using UnityEngine;

namespace SimpleRustActor.AOT.Core
{
    /*
     功能：统一资源加载器，负责从 Assets/Resources 同步或异步加载并实例化 Prefab，同时自动补齐中文字体。
     */
    public class ResourceLoader : MonoSingleton<ResourceLoader>
    {
        /// <summary>同步加载并实例化指定路径的 Prefab</summary>
        public GameObject LoadAndInstantiate(string resourcePath)
        {
            GameObject loaded = Load<GameObject>(resourcePath);
            if (loaded == null)
            {
                Debug.LogError($"[ResourceLoader] 未找到资源: {resourcePath}");
                return null;
            }

            GameObject instance = Instantiate(loaded);
            instance.name = loaded.name;
            FontManager.ApplyFallbackFont(instance);
            return instance;
        }

        /// <summary>异步加载并实例化指定路径的 Prefab</summary>
        public void LoadAndInstantiateAsync(string resourcePath, Action<GameObject> onInstantiated)
        {
            StartCoroutine(LoadAndInstantiateCoroutine(resourcePath, onInstantiated));
        }

        /// <summary>直接从 Resources 目录加载指定类型资产</summary>
        public T Load<T>(string resourcePath) where T : UnityEngine.Object
        {
            return Resources.Load<T>(resourcePath);
        }

        private IEnumerator LoadAndInstantiateCoroutine(string resourcePath, Action<GameObject> onInstantiated)
        {
            ResourceRequest req = Resources.LoadAsync<GameObject>(resourcePath);
            yield return req;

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
