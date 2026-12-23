import { UILayerNameConst } from '../constant/UIOrderConst';
import { UIWindowConst } from '../constant/UIWindowConst';
import { UIManager } from '../core/UIManager';
import { ChatCtrl } from './chat/ctrl/ChatCtrl';
import { ClockCtrl } from './clock/ctrl/ClockCtrl';
import { GomokuCtrl } from './gomoku/ctrl/GomokuCtrl';
import { DrawOfferModalUI } from './gomoku/ui/DrawOfferModalUI';
import { GameOverModalUI } from './gomoku/ui/GameOverModalUI';
import { GomokuRoomUI } from './gomoku/ui/GomokuRoomUI';
import { LobbyCtrl } from './lobby/ctrl/LobbyCtrl';
import { LobbyUI } from './lobby/ui/LobbyUI';
import { LoginCtrl } from './login/ctrl/LoginCtrl';
import { LoginUI } from './login/ui/LoginUI';
import { PlayerCtrl } from './player/ctrl/PlayerCtrl';
import { RankCtrl } from './rank/ctrl/RankCtrl';
import { RankModalUI } from './rank/ui/RankModalUI';
import { ReplayCtrl } from './replay/ctrl/ReplayCtrl';
import { ReplayModalUI } from './replay/ui/ReplayModalUI';
import { ShopCtrl } from './shop/ctrl/ShopCtrl';
import { ShopModalUI } from './shop/ui/ShopModalUI';

/**
 * 9 大业务模块统一注册表（对标 client_unity_xlua/Assets/LuaScripts/Modules/ModuleRegistry.lua
 * 与服务端 server/game/src/modules/mod.rs）。
 */
export class ModuleRegistry {
    /** 注册全部 UI 视图并初始化 9 大业务控制器 */
    public static initAll(): void {
        // 1. 注册全部无脚本 UI 预制体对应的 TypeScript 视图类
        UIManager.registerWindow(UIWindowConst.LoginUI, UILayerNameConst.Main, () => new LoginUI());
        UIManager.registerWindow(UIWindowConst.LobbyUI, UILayerNameConst.Main, () => new LobbyUI());
        UIManager.registerWindow(UIWindowConst.GomokuRoomUI, UILayerNameConst.Main, () => new GomokuRoomUI());

        UIManager.registerWindow(UIWindowConst.DrawOfferModalUI, UILayerNameConst.Modal, () => new DrawOfferModalUI());
        UIManager.registerWindow(UIWindowConst.GameOverModalUI, UILayerNameConst.Modal, () => new GameOverModalUI());
        UIManager.registerWindow(UIWindowConst.ShopModalUI, UILayerNameConst.Modal, () => new ShopModalUI());
        UIManager.registerWindow(UIWindowConst.RankModalUI, UILayerNameConst.Modal, () => new RankModalUI());
        UIManager.registerWindow(UIWindowConst.ReplayModalUI, UILayerNameConst.Modal, () => new ReplayModalUI());

        // 2. 初始化全部 9 大业务控制器并注册下行协议路由
        ClockCtrl.getInstance().init();
        PlayerCtrl.getInstance().init();
        LoginCtrl.getInstance().init();
        LobbyCtrl.getInstance().init();
        ChatCtrl.getInstance().init();
        GomokuCtrl.getInstance().init();
        ShopCtrl.getInstance().init();
        RankCtrl.getInstance().init();
        ReplayCtrl.getInstance().init();
    }

    /** 驱动需要逐帧更新的业务模块（时钟与复盘播放） */
    public static tickAll(dt: number): void {
        // 1. 驱动逻辑时钟与复盘自动播放器的逐帧更新
        ClockCtrl.getInstance().tick(dt);
        ReplayCtrl.getInstance().tick(dt);
    }
}
