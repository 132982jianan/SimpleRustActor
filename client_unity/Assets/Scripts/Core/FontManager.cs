using UnityEngine;
using UnityEngine.UI;

namespace SimpleRustActor
{
    /*
     功能：全局中文字体供应器，优先加载 Windows 微软雅黑/黑体动态字体并自动兜底替换默认无中文字库字体。
     */
    public static class FontManager
    {
        private const string DefaultFontResourcePath = "Fonts/DefaultChineseFont";
        private static Font _defaultFont;

        public static Font DefaultFont
        {
            get
            {
                if (_defaultFont == null)
                {
                    _defaultFont = Resources.Load<Font>(DefaultFontResourcePath);
                }
                if (_defaultFont == null)
                {
                    _defaultFont = CreateDynamicChineseFont(18);
                }
                return _defaultFont;
            }
        }

        /// <summary>按优先级从操作系统字体库创建支持完整中文的动态字体</summary>
        public static Font CreateDynamicChineseFont(int size)
        {
            // 1. 优先尝试加载微软雅黑/黑体等系统动态字体
            string[] preferred = { "Microsoft YaHei", "Microsoft YaHei UI", "SimHei", "PingFang SC", "Arial" };
            Font font = Font.CreateDynamicFontFromOSFont(preferred, size);

            // 2. 兜底回退 Unity 内置 LegacyRuntime 字体
            if (font == null)
            {
                font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            }
            return font;
        }

        /// <summary>遍历 UI 子树并将缺失或默认内置字体替换为中文字体</summary>
        public static void ApplyFallbackFont(GameObject root)
        {
            // 1. 校验根节点与目标字体有效性
            if (root == null) return;
            Font target = DefaultFont;
            if (target == null) return;

            // 2. 遍历全部 Text 控件完成兜底字体替换
            var texts = root.GetComponentsInChildren<Text>(true);
            for (int i = 0; i < texts.Length; i++)
            {
                if (texts[i].font == null || texts[i].font.name == "LegacyRuntime" || texts[i].font.name == "Arial")
                {
                    texts[i].font = target;
                }
            }
        }
    }
}
