using UnityEngine;

namespace SimpleRustActor
{
    /*
     功能：常驻 DontDestroyOnLoad 的 MonoBehaviour 泛型单例基类。
     */
    public class MonoSingleton<T> : MonoBehaviour where T : MonoBehaviour
    {
        private static T _instance;
        private static bool _applicationQuitting;

        /// <summary>获取全局常驻单例实例</summary>
        public static T Instance
        {
            get
            {
                // 1. 应用退出阶段禁止再懒创建对象，防止场景残留警告
                if (_applicationQuitting) return null;

                // 2. 优先复用场景已有实例，不存在时自动创建常驻节点
                if (_instance == null)
                {
                    _instance = FindObjectOfType<T>();
                    if (_instance == null)
                    {
                        var go = new GameObject(typeof(T).Name);
                        _instance = go.AddComponent<T>();
                        DontDestroyOnLoad(go);
                    }
                }
                return _instance;
            }
        }

        /// <summary>绑定唯一实例并在重复挂载时自动销毁冗余对象</summary>
        protected virtual void Awake()
        {
            // 1. 首次创建则标记为常驻单例
            if (_instance == null)
            {
                _instance = this as T;
                DontDestroyOnLoad(gameObject);
            }
            else if (_instance != this)
            {
                // 2. 已存在实例时销毁重复节点
                Destroy(gameObject);
            }
        }

        /// <summary>应用退出时标记状态，阻止退出阶段再懒创建单例对象</summary>
        protected virtual void OnApplicationQuit()
        {
            // 1. 置位退出标志
            _applicationQuitting = true;
        }
    }
}
