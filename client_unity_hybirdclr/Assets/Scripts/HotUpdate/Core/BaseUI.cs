using System;
using System.Collections.Generic;
using SimpleRustActor.AOT.Core;
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.UI;

namespace SimpleRustActor.HotUpdate.Core
{
    /*
     功能：HotUpdate 纯 C# UI 视图基类，基于 AOT 层的 UIReferenceCollector 按语义 Key 强类型获取控件，
          并集中托管按钮/输入框委托与 EventBus 订阅，销毁时统一自动解绑。
     */
    public abstract class BaseUI
    {
        public string Name { get; private set; }
        public GameObject GameObject { get; private set; }
        public Transform Transform { get; private set; }
        protected UIReferenceCollector Refs { get; private set; }

        private readonly List<Button> _boundButtons = new List<Button>();
        private readonly List<InputField> _boundInputs = new List<InputField>();

        public void BindHost(string name, GameObject go)
        {
            Name = name;
            GameObject = go;
            Transform = go.transform;
            Refs = go.GetComponent<UIReferenceCollector>();
        }

        public void SetSortingOrder(int order)
        {
            if (GameObject == null) return;
            var canvas = GameObject.GetComponent<Canvas>();
            if (canvas != null)
            {
                canvas.sortingOrder = order;
            }
        }

        public virtual void OnInit() { }
        public virtual void OnShow(object args = null) { }
        public virtual void OnUpdate(float dt) { }

        public virtual void OnDestroy()
        {
            EventBus.OffOwner(this);

            for (int i = 0; i < _boundButtons.Count; i++)
            {
                if (_boundButtons[i] != null)
                {
                    _boundButtons[i].onClick.RemoveAllListeners();
                }
            }
            _boundButtons.Clear();

            for (int i = 0; i < _boundInputs.Count; i++)
            {
                if (_boundInputs[i] != null)
                {
                    _boundInputs[i].onEndEdit.RemoveAllListeners();
                }
            }
            _boundInputs.Clear();

            GameObject = null;
            Transform = null;
            Refs = null;
        }

        protected T Get<T>(string key) where T : Component
        {
            if (Refs == null)
            {
                Debug.LogWarning($"[{Name}] 缺少 UIReferenceCollector 组件");
                return null;
            }

            T comp = Refs.Get<T>(key);
            if (comp == null)
            {
                Debug.LogWarning($"[{Name}] 未找到组件 Key={key}, Type={typeof(T).Name}");
            }
            return comp;
        }

        protected GameObject GetGameObject(string key) => Refs != null ? Refs.GetGameObject(key) : null;
        protected Transform GetTransform(string key) => Refs != null ? Refs.GetTransform(key) : null;
        protected RectTransform GetRect(string key) => Get<RectTransform>(key);
        protected Text GetText(string key) => Get<Text>(key);
        protected Button GetButton(string key) => Get<Button>(key);
        protected InputField GetInput(string key) => Get<InputField>(key);
        protected Image GetImage(string key) => Get<Image>(key);
        protected RawImage GetRawImage(string key) => Get<RawImage>(key);
        protected ScrollRect GetScrollRect(string key) => Get<ScrollRect>(key);

        protected static UIReferenceCollector GetItemCollector(GameObject itemGo)
        {
            return itemGo != null ? itemGo.GetComponent<UIReferenceCollector>() : null;
        }

        protected void AddClickListener(Button btn, UnityAction handler)
        {
            if (btn == null || handler == null) return;
            btn.onClick.AddListener(handler);
            _boundButtons.Add(btn);
        }

        protected void AddInputEndEditListener(InputField input, UnityAction<string> handler)
        {
            if (input == null || handler == null) return;
            input.onEndEdit.AddListener(handler);
            _boundInputs.Add(input);
        }

        protected void AddEventListener(string eventName, Action handler)
        {
            EventBus.On(eventName, handler, this);
        }

        protected void AddEventListener<T>(string eventName, Action<T> handler)
        {
            EventBus.On(eventName, handler, this);
        }

        protected static void ClearDynamicChildren(Transform parentTf, string keepName)
        {
            if (parentTf == null) return;
            for (int i = parentTf.childCount - 1; i >= 0; i--)
            {
                Transform child = parentTf.GetChild(i);
                if (child.name == keepName) continue;

                var btns = child.gameObject.GetComponentsInChildren<Button>(true);
                for (int j = 0; j < btns.Length; j++)
                {
                    btns[j].onClick.RemoveAllListeners();
                }
                UnityEngine.Object.Destroy(child.gameObject);
            }
        }
    }
}
