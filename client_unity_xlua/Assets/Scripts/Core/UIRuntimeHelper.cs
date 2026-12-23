using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace SimpleRustActor
{
    /*
     功能：供 Lua 业务层调用的高性能运行时工具集，涵盖上海时区格式化、Portal 寻址解析、
          滚动视图置底、PlayerPrefs 封装以及程序化棋盘/棋子高清纹理生成。
     */
    public static class UIRuntimeHelper
    {
        private static readonly TimeSpan ShanghaiOffset = TimeSpan.FromHours(8);
        private static readonly Dictionary<string, Sprite> SpriteCache = new Dictionary<string, Sprite>();
        private static readonly Dictionary<string, Texture2D> GobanTexCache = new Dictionary<string, Texture2D>();

        [Serializable]
        private class PortalAddressDto
        {
            public string ip;
            public int port;
        }

        /// <summary>返回当前 UTC 毫秒时间戳</summary>
        public static long NowUnixMs()
        {
            // 1. 读取当前 UTC 时间并转换为毫秒级 Unix 时间戳
            return DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        }

        /// <summary>按固定 Asia/Shanghai (UTC+8) 时区格式化毫秒时间戳</summary>
        public static string FormatShanghaiTime(long epochMs, string format)
        {
            // 1. 过滤无效时间戳
            if (epochMs <= 0) return "--";

            // 2. 转换至 UTC+8 并按指定格式输出
            var dt = DateTimeOffset.FromUnixTimeMilliseconds(epochMs).ToOffset(ShanghaiOffset);
            return dt.ToString(string.IsNullOrEmpty(format) ? "yyyy/MM/dd HH:mm:ss" : format);
        }

        /// <summary>解析 Portal /game 返回的 JSON，拼装 Game 节点 WebSocket 地址</summary>
        public static string ParsePortalGameWsUrl(string json)
        {
            // 1. 校验响应体非空
            if (string.IsNullOrWhiteSpace(json)) return string.Empty;

            // 2. 反序列化 ip/port 并处理 IPv6 方括号格式
            try
            {
                var dto = JsonUtility.FromJson<PortalAddressDto>(json);
                if (dto == null || string.IsNullOrWhiteSpace(dto.ip) || dto.port <= 0)
                {
                    return string.Empty;
                }
                string host = dto.ip.Contains(":") && !dto.ip.StartsWith("[") ? $"[{dto.ip}]" : dto.ip;
                return $"ws://{host}:{dto.port}/ws";
            }
            catch (Exception ex)
            {
                Debug.LogError($"[UIRuntimeHelper] 解析 Portal 响应失败: {ex.Message}");
                return string.Empty;
            }
        }

        /// <summary>刷新布局并将 ScrollRect 滚动到底部</summary>
        public static void ScrollToBottom(ScrollRect scrollRect)
        {
            // 1. 校验组件有效性
            if (scrollRect == null) return;

            // 2. 立即重建画布与内容布局后将归一化纵向位置置 0
            Canvas.ForceUpdateCanvases();
            if (scrollRect.content != null)
            {
                LayoutRebuilder.ForceRebuildLayoutImmediate(scrollRect.content);
            }
            scrollRect.verticalNormalizedPosition = 0f;
        }

        /// <summary>强制刷新指定 RectTransform 布局</summary>
        public static void ForceRebuildLayout(RectTransform rect)
        {
            // 1. 校验节点非空后立即触发 UGUI 布局重建
            if (rect == null) return;
            LayoutRebuilder.ForceRebuildLayoutImmediate(rect);
        }

        /// <summary>读取本地持久化 PlayerPrefs 字符串配置</summary>
        public static string GetPref(string key, string defaultValue)
        {
            // 1. 按键名读取配置并在缺失时返回兜底默认值
            return PlayerPrefs.GetString(key, defaultValue ?? string.Empty);
        }

        /// <summary>写入并立即落盘本地 PlayerPrefs 字符串配置</summary>
        public static void SetPref(string key, string value)
        {
            // 1. 写入键值并触发 PlayerPrefs 立即持久化保存
            PlayerPrefs.SetString(key, value ?? string.Empty);
            PlayerPrefs.Save();
        }

        /// <summary>程序化生成抗锯齿五子棋木纹棋盘纹理（与 Vue SVG 比例、色值、星位 1:1 对齐）</summary>
        public static Texture2D CreateGobanTexture(int boardSize, int texSize)
        {
            // 1. 规范参数并优先命中纹理缓存
            if (boardSize < 5) boardSize = 15;
            if (texSize < 256) texSize = 600;

            string key = $"{boardSize}_{texSize}";
            if (GobanTexCache.TryGetValue(key, out Texture2D cached) && cached != null)
            {
                return cached;
            }

            // 2. 初始化底色与外框微装饰边
            var tex = new Texture2D(texSize, texSize, TextureFormat.RGBA32, false)
            {
                filterMode = FilterMode.Bilinear,
                wrapMode = TextureWrapMode.Clamp
            };

            Color32 bg32 = new Color32(0xE5, 0xB9, 0x74, 0xFF);
            Color32 line32 = new Color32(0x5B, 0x3B, 0x14, 0xFF);
            Color32 star32 = new Color32(0x4B, 0x2F, 0x0E, 0xFF);
            Color32 bh32 = new Color32(0xD4, 0xA2, 0x56, 0xFF);

            var pixels = new Color32[texSize * texSize];
            for (int i = 0; i < pixels.Length; i++) pixels[i] = bg32;

            int frameWidth = Mathf.Max(2, texSize / 150);
            for (int y = 0; y < texSize; y++)
            {
                for (int x = 0; x < texSize; x++)
                {
                    if (x < frameWidth || x >= texSize - frameWidth || y < frameWidth || y >= texSize - frameWidth)
                    {
                        pixels[y * texSize + x] = bh32;
                    }
                }
            }

            // 3. 绘制 boardSize × boardSize 纵横网格线
            float margin = texSize * 0.05f;
            float span = texSize - margin * 2f;
            float step = span / (boardSize - 1);
            int halfThickness = Mathf.Max(1, Mathf.RoundToInt(texSize / 600f));

            for (int i = 0; i < boardSize; i++)
            {
                int pos = Mathf.RoundToInt(margin + i * step);
                int start = Mathf.RoundToInt(margin);
                int end = Mathf.RoundToInt(texSize - margin);

                for (int dy = -halfThickness; dy <= halfThickness; dy++)
                {
                    int py = Mathf.Clamp(pos + dy, 0, texSize - 1);
                    for (int px = start; px <= end; px++) pixels[py * texSize + px] = line32;
                }

                for (int dx = -halfThickness; dx <= halfThickness; dx++)
                {
                    int px = Mathf.Clamp(pos + dx, 0, texSize - 1);
                    for (int py = start; py <= end; py++) pixels[py * texSize + px] = line32;
                }
            }

            // 4. 绘制标准星位点并提交 GPU 纹理与缓存
            var stars = new List<Vector2Int>();
            if (boardSize == 15)
            {
                stars.Add(new Vector2Int(3, 3));
                stars.Add(new Vector2Int(11, 3));
                stars.Add(new Vector2Int(7, 7));
                stars.Add(new Vector2Int(3, 11));
                stars.Add(new Vector2Int(11, 11));
            }
            else if (boardSize % 2 == 1)
            {
                int mid = boardSize / 2;
                stars.Add(new Vector2Int(mid, mid));
            }

            float starRadius = texSize * (4.5f / 600f);
            foreach (var s in stars)
            {
                float cx = margin + s.x * step;
                float cy = texSize - (margin + s.y * step);
                int minX = Mathf.Max(0, Mathf.FloorToInt(cx - starRadius - 1));
                int maxX = Mathf.Min(texSize - 1, Mathf.CeilToInt(cx + starRadius + 1));
                int minY = Mathf.Max(0, Mathf.FloorToInt(cy - starRadius - 1));
                int maxY = Mathf.Min(texSize - 1, Mathf.CeilToInt(cy + starRadius + 1));

                for (int py = minY; py <= maxY; py++)
                {
                    for (int px = minX; px <= maxX; px++)
                    {
                        float dist = Mathf.Sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy));
                        if (dist <= starRadius) pixels[py * texSize + px] = star32;
                    }
                }
            }

            tex.SetPixels32(pixels);
            tex.Apply(false, false);
            GobanTexCache[key] = tex;
            return tex;
        }

        /// <summary>程序化生成抗锯齿圆形 Sprite（用于黑子、白子与最新落子红点）</summary>
        public static Sprite CreateCircleSprite(int size, string fillHex, string borderHex, float borderPx)
        {
            // 1. 优先命中 Sprite 缓存
            if (size < 16) size = 64;
            string key = $"circle_{size}_{fillHex}_{borderHex}_{borderPx:F1}";
            if (SpriteCache.TryGetValue(key, out Sprite cached) && cached != null)
            {
                return cached;
            }

            // 2. 解析填充色与描边色并逐像素抗锯齿光栅化
            ColorUtility.TryParseHtmlString(fillHex, out Color fillColor);
            ColorUtility.TryParseHtmlString(borderHex, out Color borderColor);

            var tex = new Texture2D(size, size, TextureFormat.RGBA32, false)
            {
                filterMode = FilterMode.Bilinear,
                wrapMode = TextureWrapMode.Clamp
            };

            float half = (size - 1) * 0.5f;
            float outerR = half - 1.0f;
            float innerR = Mathf.Max(0f, outerR - borderPx);

            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float dx = x - half;
                    float dy = y - half;
                    float d = Mathf.Sqrt(dx * dx + dy * dy);
                    if (d <= innerR)
                    {
                        pixels[y * size + x] = fillColor;
                    }
                    else if (d <= outerR)
                    {
                        float t = Mathf.Clamp01((d - innerR) / Mathf.Max(0.01f, borderPx));
                        pixels[y * size + x] = Color.Lerp(fillColor, borderColor, t);
                    }
                    else if (d <= outerR + 1.0f)
                    {
                        Color edge = borderPx > 0.01f ? borderColor : fillColor;
                        edge.a = Mathf.Clamp01(outerR + 1.0f - d) * edge.a;
                        pixels[y * size + x] = edge;
                    }
                    else
                    {
                        pixels[y * size + x] = Color.clear;
                    }
                }
            }

            // 3. 提交纹理并生成缓存 Sprite
            tex.SetPixels(pixels);
            tex.Apply(false, false);

            var sprite = Sprite.Create(tex, new Rect(0, 0, size, size), new Vector2(0.5f, 0.5f), 100f);
            SpriteCache[key] = sprite;
            return sprite;
        }
    }
}
