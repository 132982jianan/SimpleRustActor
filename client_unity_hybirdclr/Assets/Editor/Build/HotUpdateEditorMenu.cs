using SimpleRustActor.AOT.Constant;
using UnityEditor;
using UnityEngine;

namespace SimpleRustActor.Editor.Build
{
    /*
     功能：Unity Editor 调试模式切换菜单，支持在「直跑 HotUpdate 源码」与「Play 前校验 HotUpdate.dll.bytes」之间一键切换。
     */
    public static class HotUpdateEditorMenu
    {
        private const string ToggleVerifyMenuPath = "Tools/SimpleRustActor/HotUpdate/Verify Compiled DLL On Play";

        [MenuItem(ToggleVerifyMenuPath)]
        private static void ToggleVerifyCompiledDllOnPlay()
        {
            bool next = !EditorPrefs.GetBool(HotUpdateConst.EditorVerifyDllPrefKey, false);
            EditorPrefs.SetBool(HotUpdateConst.EditorVerifyDllPrefKey, next);
            Debug.Log($"[HotUpdateEditorMenu] Editor Play 前校验 HotUpdate.dll.bytes 已切换为: {(next ? "开启" : "关闭（纯源码直跑）")}");
        }

        [MenuItem(ToggleVerifyMenuPath, true)]
        private static bool ToggleVerifyCompiledDllOnPlayValidate()
        {
            Menu.SetChecked(ToggleVerifyMenuPath, EditorPrefs.GetBool(HotUpdateConst.EditorVerifyDllPrefKey, false));
            return true;
        }
    }
}
