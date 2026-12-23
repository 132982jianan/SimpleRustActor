using System.IO;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace SimpleRustActor.Editor
{
    /// <summary>
    /// 打包前置钩子：将 Assets/LuaScripts（含 .lua、Luban Lua 配置表、game_proto.pb.bytes）完整镜像到
    /// Assets/StreamingAssets/LuaScripts，确保 Windows Standalone 可直接加载全部脚本与协议。
    /// </summary>
    public class LuaBuildProcessor : IPreprocessBuildWithReport
    {
        public int callbackOrder => 0;

        /// <summary>Unity 构建前置回调：同步全部 Lua、协议与配置表至 StreamingAssets</summary>
        public void OnPreprocessBuild(BuildReport report)
        {
            // 1. 执行 LuaScripts 到 StreamingAssets 的全量镜像同步
            SyncLuaToStreamingAssets();
        }

        /// <summary>将 Assets/LuaScripts 目录下除 .meta 外的全部文件镜像复制到 StreamingAssets/LuaScripts</summary>
        [MenuItem("Tools/SimpleRustActor/Sync LuaScripts To StreamingAssets")]
        public static void SyncLuaToStreamingAssets()
        {
            // 1. 校验源脚本目录存在
            string srcDir = Path.Combine(Application.dataPath, "LuaScripts");
            string dstDir = Path.Combine(Application.streamingAssetsPath, "LuaScripts");

            if (!Directory.Exists(srcDir))
            {
                Debug.LogError($"[LuaBuildProcessor] 源目录不存在: {srcDir}");
                return;
            }

            // 2. 清空并重建 StreamingAssets/LuaScripts 目标目录
            if (Directory.Exists(dstDir))
            {
                Directory.Delete(dstDir, true);
            }
            Directory.CreateDirectory(dstDir);

            // 3. 递归复制全部脚本、协议描述集与 Luban 配置表（过滤 .meta）
            int copied = 0;
            foreach (string file in Directory.GetFiles(srcDir, "*", SearchOption.AllDirectories))
            {
                if (file.EndsWith(".meta")) continue;
                string rel = file.Substring(srcDir.Length).TrimStart(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
                string dst = Path.Combine(dstDir, rel);
                string parent = Path.GetDirectoryName(dst);
                if (!string.IsNullOrEmpty(parent) && !Directory.Exists(parent))
                {
                    Directory.CreateDirectory(parent);
                }
                File.Copy(file, dst, true);
                copied++;
            }

            // 4. 刷新 Unity 资源数据库并输出同步数量
            AssetDatabase.Refresh();
            Debug.Log($"[LuaBuildProcessor] 已同步 {copied} 个 Lua/协议/配置文件至 StreamingAssets/LuaScripts");
        }
    }
}
