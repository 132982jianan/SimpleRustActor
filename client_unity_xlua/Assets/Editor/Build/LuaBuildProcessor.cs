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

        public void OnPreprocessBuild(BuildReport report)
        {
            SyncLuaToStreamingAssets();
        }

        [MenuItem("Tools/SimpleRustActor/Sync LuaScripts To StreamingAssets")]
        public static void SyncLuaToStreamingAssets()
        {
            string srcDir = Path.Combine(Application.dataPath, "LuaScripts");
            string dstDir = Path.Combine(Application.streamingAssetsPath, "LuaScripts");

            if (!Directory.Exists(srcDir))
            {
                Debug.LogError($"[LuaBuildProcessor] 源目录不存在: {srcDir}");
                return;
            }

            if (Directory.Exists(dstDir))
            {
                Directory.Delete(dstDir, true);
            }
            Directory.CreateDirectory(dstDir);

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

            AssetDatabase.Refresh();
            Debug.Log($"[LuaBuildProcessor] 已同步 {copied} 个 Lua/协议/配置文件至 StreamingAssets/LuaScripts");
        }
    }
}
