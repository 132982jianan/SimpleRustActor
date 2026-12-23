using SimpleRustActor.AOT.Core;
using SimpleRustActor.AOT.HotUpdate;
using SimpleRustActor.AOT.Network;
using UnityEngine;

namespace SimpleRustActor.AOT
{
    /*
     功能：Unity HybridCLR 客户端启动入口（挂载于 Boot.unity 的 Main 根节点），
          负责预热 AOT 基础设施底座、通过 HotUpdateBootstrap 拉起 HotUpdate.GameApp 并驱动每帧更新与退出清理。
     */
    public class Main : MonoBehaviour
    {
        public static GameObject UIRoot { get; private set; }

        private void Awake()
        {
            UIRoot = gameObject;
            DontDestroyOnLoad(gameObject);

            _ = FontManager.DefaultFont;
            _ = ResourceLoader.Instance;
            _ = HttpManager.Instance;
            _ = WebSocketManager.Instance;
        }

        private void Start()
        {
            HotUpdateBootstrap.Instance.StartHotUpdate();
        }

        private void Update()
        {
            HotUpdateBootstrap.Instance.Tick(Time.deltaTime);
        }

        private void OnApplicationQuit()
        {
            HotUpdateBootstrap.Instance.Shutdown();
        }

        private void OnDestroy()
        {
            HotUpdateBootstrap.Instance.Shutdown();
        }
    }
}
