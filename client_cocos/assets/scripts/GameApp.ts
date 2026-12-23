import { _decorator, Component, Director, director, view } from 'cc';
import { EDITOR } from 'cc/env';
import { ConfigManager } from './config/ConfigManager';
import { ToastKindConst } from './constant/ToastKindConst';
import { UIWindowConst } from './constant/UIWindowConst';
import { EventBus } from './core/EventBus';
import { FormatUtil } from './core/FormatUtil';
import { ResourceLoader } from './core/ResourceLoader';
import { ToastManager } from './core/ToastManager';
import { UIManager } from './core/UIManager';
import { WaitingManager } from './core/WaitingManager';
import { ModuleRegistry } from './modules/ModuleRegistry';
import { NetClient } from './net/NetClient';

const { ccclass } = _decorator;

/**
 * 全工程唯一挂载在 Boot.scene Canvas 上的入口引导脚本（全部 10 个业务 Prefab 均零自定义脚本）。
 * 启动期全程采用 async / await 串行完成：
 *   1. 初始化 4 层 UI 容器；
 *   2. 加载 Luban 4.11 JSON 配置表与公共图元精灵；
 *   3. 装配 9 大业务模块并打开 LoginUI；
 *   4. 在 update(dt) 中统一驱动网络心跳、逻辑时钟、棋谱回放自动步进与 Toast 倒计时。
 */
@ccclass('GameApp')
export class GameApp extends Component {
    private static booted = false;
    private ready = false;

    public static isBooted(): boolean {
        return GameApp.booted;
    }

    protected onLoad(): void {
        if (GameApp.booted) {
            return;
        }
        GameApp.booted = true;
        view.enableRetina(true);
        void this.bootstrap();
    }

    protected update(dt: number): void {
        if (!this.ready) {
            return;
        }
        NetClient.tick(dt);
        ToastManager.tick(dt);
        ModuleRegistry.tickAll(dt);
    }

    protected onDestroy(): void {
        this.ready = false;
        GameApp.booted = false;
        NetClient.disconnect(false);
        NetClient.clearRoutes();
        ToastManager.dispose();
        WaitingManager.dispose();
        UIManager.disposeAll();
        EventBus.clear();
    }

    private async bootstrap(): Promise<void> {
        try {
            UIManager.init(this.node);
            await Promise.all([
                ConfigManager.loadAll(),
                ResourceLoader.preloadCommonSprites(),
            ]);
            ModuleRegistry.initAll();
            await UIManager.showWindow(UIWindowConst.LoginUI);
            this.ready = true;
        } catch (err) {
            console.error('[GameApp] 启动初始化失败:', err);
            await ToastManager.show(`启动失败：${FormatUtil.formatError(err)}`, ToastKindConst.Error);
        }
    }
}

// 运行期兜底守卫：若场景重建导致 GameApp 未在场景节点挂载，自动附加至 Canvas 确保零白屏
if (!EDITOR) {
    director.on(Director.EVENT_AFTER_SCENE_LAUNCH, () => {
        if (!GameApp.isBooted()) {
            const scene = director.getScene();
            const canvas = scene?.getChildByName('Canvas');
            if (canvas && !canvas.getComponent(GameApp)) {
                canvas.addComponent(GameApp);
            }
        }
    });
}
