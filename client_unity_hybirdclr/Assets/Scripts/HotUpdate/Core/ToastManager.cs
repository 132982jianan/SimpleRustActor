using SimpleRustActor.AOT.Constant;
using SimpleRustActor.AOT.Core;
using SimpleRustActor.HotUpdate.Constant;
using UnityEngine;
using UnityEngine.UI;

namespace SimpleRustActor.HotUpdate.Core
{
    /*
     功能：全局顶部提示条管理器，支持 Info / Ok / Error 三色样式展示与定时自动销毁。
     */
    public static class ToastManager
    {
        private static GameObject _uiRoot;
        private static GameObject _activeToastGo;
        private static float _remainSeconds;
        private static int _topOrder = UIOrderConst.Toast;

        public static void Init(GameObject uiRoot)
        {
            _uiRoot = uiRoot;
            Clear();
            _topOrder = UIOrderConst.Toast;
        }

        public static void Show(string message, ToastKindConst kind = ToastKindConst.Info, float duration = GameConst.ToastDurationSeconds)
        {
            if (string.IsNullOrEmpty(message)) return;
            Clear();

            GameObject go = ResourceLoader.Instance.LoadAndInstantiate(UIWindowConst.ToastUI);
            if (go == null) return;

            if (_uiRoot != null)
            {
                go.transform.SetParent(_uiRoot.transform, false);
            }

            _topOrder++;
            var canvas = go.GetComponent<Canvas>();
            if (canvas != null)
            {
                canvas.sortingOrder = _topOrder;
            }

            var refs = go.GetComponent<UIReferenceCollector>();
            if (refs != null)
            {
                Image bg = refs.Get<Image>(UIRefKeyConst.Toast.CardBg);
                Image accent = refs.Get<Image>(UIRefKeyConst.Toast.AccentImg);
                Text label = refs.Get<Text>(UIRefKeyConst.Toast.MessageText);

                if (bg != null) bg.color = ResolveBgColor(kind);
                if (accent != null) accent.color = ResolveAccentColor(kind);
                if (label != null) label.text = message;
            }

            _activeToastGo = go;
            _remainSeconds = duration > 0f ? duration : GameConst.ToastDurationSeconds;
        }

        public static void Clear()
        {
            if (_activeToastGo != null)
            {
                UnityEngine.Object.Destroy(_activeToastGo);
                _activeToastGo = null;
            }
            _remainSeconds = 0f;
        }

        public static void Tick(float dt)
        {
            if (_activeToastGo == null) return;
            _remainSeconds -= dt;
            if (_remainSeconds <= 0f)
            {
                Clear();
            }
        }

        private static Color ResolveBgColor(ToastKindConst kind)
        {
            switch (kind)
            {
                case ToastKindConst.Ok:
                    return UIThemeConst.Hex(UIThemeConst.ToastOkBgHex, 0.96f);
                case ToastKindConst.Error:
                    return UIThemeConst.Hex(UIThemeConst.ToastErrorBgHex, 0.96f);
                default:
                    return UIThemeConst.Hex(UIThemeConst.ToastInfoBgHex, 0.96f);
            }
        }

        private static Color ResolveAccentColor(ToastKindConst kind)
        {
            switch (kind)
            {
                case ToastKindConst.Ok:
                    return UIThemeConst.Hex(UIThemeConst.AccentEmeraldHex, 0.95f);
                case ToastKindConst.Error:
                    return UIThemeConst.Hex(UIThemeConst.DangerBrightHex, 0.95f);
                default:
                    return UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.85f);
            }
        }
    }
}
