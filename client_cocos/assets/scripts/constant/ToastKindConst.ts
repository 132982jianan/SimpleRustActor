/**
 * 全局 Toast 提示条样式类型枚举常量（1:1 对齐 client_unity_xlua/Assets/LuaScripts/Constant/ToastKindConst.lua）。
 */
export const ToastKindConst = {
    Info: 'info',
    Ok: 'ok',
    Error: 'error',
} as const;

export type ToastKind = (typeof ToastKindConst)[keyof typeof ToastKindConst];
