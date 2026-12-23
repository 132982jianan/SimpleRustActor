using UnityEngine;

namespace SimpleRustActor.AOT.Core
{
    /*
     功能：常驻 DontDestroyOnLoad 的 MonoBehaviour 泛型单例基类。
     */
    public class MonoSingleton<T> : MonoBehaviour where T : MonoBehaviour
    {
        private static T _instance;
        private static bool _applicationQuitting;

        public static T Instance
        {
            get
            {
                if (_applicationQuitting) return null;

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

        protected virtual void Awake()
        {
            if (_instance == null)
            {
                _instance = this as T;
                DontDestroyOnLoad(gameObject);
            }
            else if (_instance != this)
            {
                Destroy(gameObject);
            }
        }

        protected virtual void OnApplicationQuit()
        {
            _applicationQuitting = true;
        }
    }
}
