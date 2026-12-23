using System.IO;
using System.Text;
using UnityEngine;

namespace SimpleRustActor.AOT.HotUpdate
{
    /*
     功能：基于 Application.streamingAssetsPath 的本地热更资产读取器（Windows / Editor 直接读取文件）。
     */
    public sealed class StreamingAssetsHotUpdateProvider : IHotUpdateAssetProvider
    {
        private readonly string _rootPath;

        public StreamingAssetsHotUpdateProvider(string customRootPath = null)
        {
            _rootPath = string.IsNullOrEmpty(customRootPath) ? Application.streamingAssetsPath : customRootPath;
        }

        public bool Exists(string relativePath)
        {
            string fullPath = ResolvePath(relativePath);
            return File.Exists(fullPath);
        }

        public byte[] ReadAllBytes(string relativePath)
        {
            string fullPath = ResolvePath(relativePath);
            if (!File.Exists(fullPath))
            {
                throw new FileNotFoundException($"[HotUpdateProvider] 未找到热更二进制资产: {fullPath}", fullPath);
            }
            return File.ReadAllBytes(fullPath);
        }

        public string ReadAllText(string relativePath)
        {
            string fullPath = ResolvePath(relativePath);
            if (!File.Exists(fullPath))
            {
                throw new FileNotFoundException($"[HotUpdateProvider] 未找到热更文本资产: {fullPath}", fullPath);
            }
            return File.ReadAllText(fullPath, Encoding.UTF8);
        }

        private string ResolvePath(string relativePath)
        {
            string normalized = (relativePath ?? string.Empty).Replace('\\', '/').TrimStart('/');
            return Path.Combine(_rootPath, normalized);
        }
    }
}
