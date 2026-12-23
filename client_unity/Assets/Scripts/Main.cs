using UnityEngine;

namespace SimpleRustActor
{
    /*
     功能：Unity 客户端启动入口（挂载于 Boot.unity 的 Main 根节点），负责初始化 C# 基础设施底座并拉起最外层 Lua 启动类 GameApp。
     */
    public class Main : MonoBehaviour
    {
        public static GameObject UIRoot { get; private set; }

        /// <summary>初始化全局 UI 根节点与全部 C# 底座单例</summary>
        private void Awake()
        {
            // 1. 绑定常驻 UI 根节点并禁止切换场景销毁
            UIRoot = gameObject;
            DontDestroyOnLoad(gameObject);

            // 2. 预热中文字体、资源加载器、HTTP/WS 传输层与 Lua 宿主
            _ = FontManager.DefaultFont;
            _ = ResourceLoader.Instance;
            _ = HttpManager.Instance;
            _ = WebSocketManager.Instance;
            _ = LuaManager.Instance;
        }

        /// <summary>启动 Lua 主入口 GameApp</summary>
        private void Start()
        {
            // 1. 拉起 main.lua 中的 GameApp 启动类
            LuaManager.Instance.StartMain();
        }
    }
}
