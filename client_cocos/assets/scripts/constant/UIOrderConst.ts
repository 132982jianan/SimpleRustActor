/**
 * UI 渲染层级基数与分层节点名常量（1:1 对齐 client_unity_xlua/Assets/LuaScripts/Constant/UIOrderConst.lua）。
 */
export const UIOrderConst = {
    MainBase: 100,
    ModalBase: 1000,
    Toast: 10000,
    Waiting: 20000,
    WaitingBox: 30000,
} as const;

export const UILayerNameConst = {
    Main: 'LayerMain',
    Modal: 'LayerModal',
    Toast: 'LayerToast',
    Waiting: 'LayerWaiting',
} as const;
