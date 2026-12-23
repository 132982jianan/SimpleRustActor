using System;
using System.Collections.Generic;
using UnityEngine;

namespace SimpleRustActor.HotUpdate.Core
{
    /*
     功能：HotUpdate 内部领域事件总线，支持无参及强类型单参订阅、按 Owner 批量注销，彻底解耦模块与视图。
     */
    public static class EventBus
    {
        private struct Entry
        {
            public Delegate Handler;
            public object Owner;
        }

        private static readonly Dictionary<string, List<Entry>> Listeners = new Dictionary<string, List<Entry>>();

        public static void On(string eventName, Action handler, object owner = null)
        {
            AddEntry(eventName, handler, owner);
        }

        public static void On<T>(string eventName, Action<T> handler, object owner = null)
        {
            AddEntry(eventName, handler, owner);
        }

        public static void Emit(string eventName)
        {
            if (string.IsNullOrEmpty(eventName) || !Listeners.TryGetValue(eventName, out List<Entry> list) || list.Count == 0)
            {
                return;
            }

            var snapshot = new List<Entry>(list);
            for (int i = 0; i < snapshot.Count; i++)
            {
                if (snapshot[i].Handler is Action action)
                {
                    try
                    {
                        action();
                    }
                    catch (Exception ex)
                    {
                        Debug.LogError($"[EventBus] 处理事件 {eventName} 异常: {ex}");
                    }
                }
            }
        }

        public static void Emit<T>(string eventName, T payload)
        {
            if (string.IsNullOrEmpty(eventName) || !Listeners.TryGetValue(eventName, out List<Entry> list) || list.Count == 0)
            {
                return;
            }

            var snapshot = new List<Entry>(list);
            for (int i = 0; i < snapshot.Count; i++)
            {
                try
                {
                    if (snapshot[i].Handler is Action<T> typedAction)
                    {
                        typedAction(payload);
                    }
                    else if (snapshot[i].Handler is Action plainAction)
                    {
                        plainAction();
                    }
                }
                catch (Exception ex)
                {
                    Debug.LogError($"[EventBus] 处理事件 {eventName} 异常: {ex}");
                }
            }
        }

        public static void OffOwner(object owner)
        {
            if (owner == null) return;
            foreach (var kv in Listeners)
            {
                List<Entry> list = kv.Value;
                for (int i = list.Count - 1; i >= 0; i--)
                {
                    if (ReferenceEquals(list[i].Owner, owner))
                    {
                        list.RemoveAt(i);
                    }
                }
            }
        }

        public static void ClearAll()
        {
            Listeners.Clear();
        }

        private static void AddEntry(string eventName, Delegate handler, object owner)
        {
            if (string.IsNullOrEmpty(eventName) || handler == null) return;
            if (!Listeners.TryGetValue(eventName, out List<Entry> list))
            {
                list = new List<Entry>(4);
                Listeners[eventName] = list;
            }
            list.Add(new Entry { Handler = handler, Owner = owner });
        }
    }
}
