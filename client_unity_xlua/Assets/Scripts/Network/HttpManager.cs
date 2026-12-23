using System;
using System.Collections;
using UnityEngine;
using UnityEngine.Networking;

namespace SimpleRustActor
{
    /*
     功能：基于 UnityWebRequest 的轻量 HTTP 客户端，负责向 Portal 节点 GET /game 获取可用 Game WebSocket 地址。
     */
    public class HttpManager : MonoSingleton<HttpManager>
    {
        /// <summary>发起异步 HTTP GET 请求并通过回调返回响应文本或错误信息</summary>
        public void Get(string url, Action<string> onSuccess, Action<string> onError)
        {
            // 1. 启动协程执行无缓存 GET 请求
            StartCoroutine(GetCoroutine(url, onSuccess, onError));
        }

        /// <summary>执行 HTTP GET 请求并派发成功或失败回调的协程</summary>
        private IEnumerator GetCoroutine(string url, Action<string> onSuccess, Action<string> onError)
        {
            // 1. 构造带 8 秒超时与 no-store 头的 UnityWebRequest
            using (var request = UnityWebRequest.Get(url))
            {
                request.timeout = 8;
                request.SetRequestHeader("Cache-Control", "no-store");

                // 2. 等待 HTTP 响应完成
                yield return request.SendWebRequest();

                // 3. 按结果回调成功文本或错误提示
                if (request.result == UnityWebRequest.Result.Success)
                {
                    onSuccess?.Invoke(request.downloadHandler.text);
                }
                else
                {
                    string err = request.responseCode > 0
                        ? $"请求 Portal 失败: HTTP {request.responseCode} ({request.error})"
                        : $"请求 Portal 失败: {request.error}";
                    onError?.Invoke(err);
                }
            }
        }
    }
}
