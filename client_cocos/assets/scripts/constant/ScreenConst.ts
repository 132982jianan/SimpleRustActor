/**
 * 顶层页面路由枚举常量（1:1 对齐 client_unity_xlua/Assets/LuaScripts/Constant/ScreenConst.lua）。
 */
export const ScreenConst = {
    Login: 'login',
    Lobby: 'lobby',
    Room: 'room',
} as const;

export type ScreenName = (typeof ScreenConst)[keyof typeof ScreenConst];
