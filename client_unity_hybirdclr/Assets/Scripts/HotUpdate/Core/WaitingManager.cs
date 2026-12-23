using SimpleRustActor.AOT.Core;
using SimpleRustActor.HotUpdate.Constant;
using UnityEngine;
using UnityEngine.UI;

namespace SimpleRustActor.HotUpdate.Core
{
    /*
     功能：全局防穿透加载遮罩管理器（登录握手、断线重连期间展示状态提示）。
     */
    public static class WaitingManager
    {
        private static GameObject _uiRoot;
        private static GameObject _waitingGo;
        private static Text _tipText;

        public static void Init(GameObject uiRoot)
        {
            _uiRoot = uiRoot;
            Destroy();
        }

        public static void Show(string tip)
        {
            if (_waitingGo == null)
            {
                _waitingGo = ResourceLoader.Instance.LoadAndInstantiate(UIWindowConst.WaitingUI);
                if (_waitingGo == null) return;

                if (_uiRoot != null)
                {
                    _waitingGo.transform.SetParent(_uiRoot.transform, false);
                }

                var canvas = _waitingGo.GetComponent<Canvas>();
                if (canvas != null)
                {
                    canvas.sortingOrder = UIOrderConst.Waiting;
                }

                var refs = _waitingGo.GetComponent<UIReferenceCollector>();
                _tipText = refs != null ? refs.Get<Text>(UIRefKeyConst.Waiting.TipText) : null;
            }

            _waitingGo.SetActive(true);
            if (_tipText != null)
            {
                _tipText.text = string.IsNullOrEmpty(tip) ? "请稍候..." : tip;
            }
        }

        public static void Hide()
        {
            if (_waitingGo != null)
            {
                _waitingGo.SetActive(false);
            }
        }

        public static void Destroy()
        {
            if (_waitingGo != null)
            {
                UnityEngine.Object.Destroy(_waitingGo);
                _waitingGo = null;
                _tipText = null;
            }
        }
    }
}
