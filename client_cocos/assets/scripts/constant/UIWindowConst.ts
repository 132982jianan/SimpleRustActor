/**
 * UI 窗口与 resources/prefabs 预制体名称常量总表
 * （1:1 对齐 client_unity_xlua/Assets/LuaScripts/Constant/UIWindowConst.lua）。
 */
export const UIWindowConst = {
    // 主界面
    LoginUI: 'LoginUI',
    LobbyUI: 'LobbyUI',
    GomokuRoomUI: 'GomokuRoomUI',

    // 业务弹窗
    DrawOfferModalUI: 'DrawOfferModalUI',
    GameOverModalUI: 'GameOverModalUI',
    ShopModalUI: 'ShopModalUI',
    RankModalUI: 'RankModalUI',
    ReplayModalUI: 'ReplayModalUI',

    // 全局组件
    ToastUI: 'ToastUI',
    WaitingUI: 'WaitingUI',
} as const;

export type UIWindowName = (typeof UIWindowConst)[keyof typeof UIWindowConst];
