using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.UI;
using XLua;

namespace SimpleRustActor.Editor
{
    /// <summary>
    /// xLua 静态绑定配置（LuaCallCSharp / CSharpCallLua / BlackList），保证 Windows Standalone 零反射缺失。
    /// </summary>
    public static class XLuaGenConfig
    {
        [LuaCallCSharp]
        public static readonly List<Type> LuaCallCSharp = new List<Type>
        {
            typeof(UnityEngine.Object),
            typeof(GameObject),
            typeof(Component),
            typeof(Behaviour),
            typeof(MonoBehaviour),
            typeof(Transform),
            typeof(RectTransform),
            typeof(Canvas),
            typeof(CanvasGroup),
            typeof(Graphic),
            typeof(Image),
            typeof(RawImage),
            typeof(Text),
            typeof(Button),
            typeof(Button.ButtonClickedEvent),
            typeof(InputField),
            typeof(InputField.SubmitEvent),
            typeof(InputField.OnChangeEvent),
            typeof(ScrollRect),
            typeof(LayoutElement),
            typeof(HorizontalLayoutGroup),
            typeof(VerticalLayoutGroup),
            typeof(GridLayoutGroup),
            typeof(ContentSizeFitter),
            typeof(LayoutRebuilder),
            typeof(Color),
            typeof(Color32),
            typeof(ColorUtility),
            typeof(Vector2),
            typeof(Vector3),
            typeof(Texture2D),
            typeof(Sprite),
            typeof(Time),
            typeof(Debug),
            typeof(PlayerPrefs),
            typeof(Application),
            typeof(Main),
            typeof(ResourceLoader),
            typeof(FontManager),
            typeof(UIReferenceCollector),
            typeof(UIRuntimeHelper),
            typeof(LuaManager),
            typeof(HttpManager),
            typeof(WebSocketManager),
        };

        [CSharpCallLua]
        public static readonly List<Type> CSharpCallLua = new List<Type>
        {
            typeof(Action),
            typeof(Action<float>),
            typeof(Action<string>),
            typeof(Action<bool>),
            typeof(Action<int>),
            typeof(Action<byte[]>),
            typeof(Action<GameObject>),
            typeof(UnityAction),
            typeof(UnityAction<string>),
            typeof(UnityAction<bool>),
            typeof(UnityAction<Vector2>),
        };

        [BlackList]
        public static readonly List<List<string>> BlackList = new List<List<string>>
        {
            new List<string> { "UnityEngine.UI.Text", "OnRebuildRequested" },
            new List<string> { "UnityEngine.UI.Graphic", "OnRebuildRequested" },
            new List<string> { "UnityEngine.Texture2D", "alphaIsTransparency" },
            new List<string> { "UnityEngine.WWW", "movie" },
            new List<string> { "UnityEngine.Security", "GetChainOfTrustValue" },
            new List<string> { "UnityEngine.CanvasRenderer", "onRequestRebuild" },
            new List<string> { "UnityEngine.Light", "areaSize" },
            new List<string> { "UnityEngine.Light", "lightmapBakeType" },
            new List<string> { "UnityEngine.MonoBehaviour", "runInEditMode" },
            new List<string> { "UnityEngine.InputField", "onValidateInput" },
            new List<string> { "SimpleRustActor.UIReferenceCollector", "ClearEntries" },
            new List<string> { "SimpleRustActor.UIReferenceCollector", "SetEntry", "System.String", "UnityEngine.Object" },
        };
    }
}
