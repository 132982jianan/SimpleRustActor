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

    /** 返回应用是否已完成首次启动标记 */
    public static isBooted(): boolean {
        // 1. 返回全局启动状态标志
        return GameApp.booted;
    }

    /** 节点加载生命周期：防止重复启动并触发异步引导流程 */
    protected onLoad(): void {
        // 1. 若已启动则直接忽略重复挂载
        if (GameApp.booted) {
            return;
        }
        // 2. 标记已启动并开启高清 Retina 渲染
        GameApp.booted = true;
        view.enableRetina(true);
        // 3. 异步执行应用引导初始化
        void this.bootstrap();
    }

    /** 帧更新驱动：在启动就绪后统一推进网络、Toast 与业务模块时钟 */
    protected update(dt: number): void {
        // 1. 启动流程未完成前跳过帧驱动
        if (!this.ready) {
            return;
        }
        // 2. 驱动网络心跳与连接定时逻辑
        NetClient.tick(dt);
        // 3. 驱动全局 Toast 倒计时与淡出动画
        ToastManager.tick(dt);
        // 4. 驱动所有已注册业务模块的帧更新
        ModuleRegistry.tickAll(dt);
    }

    /** 节点销毁生命周期：重置状态并释放网络、UI 与事件总线资源 */
    protected onDestroy(): void {
        // 1. 重置运行就绪与启动状态标记
        this.ready = false;
        GameApp.booted = false;
        // 2. 断开网络连接并清空协议路由表
        NetClient.disconnect(false);
        NetClient.clearRoutes();
        // 3. 销毁全局提示、加载遮罩与所有业务窗口
        ToastManager.dispose();
        WaitingManager.dispose();
        UIManager.disposeAll();
        // 4. 清空领域事件总线订阅
        EventBus.clear();
    }

    /** 应用异步启动引导：初始化层级、预加载资源、装配模块并进入登录页 */
    private async bootstrap(): Promise<void> {
        try {
            // 1. 初始化 Canvas 下的四层 UI 容器
            UIManager.init(this.node);
            // 2. 并行加载 Luban 配置表与公共图元精灵帧
            await Promise.all([
                ConfigManager.loadAll(),
                ResourceLoader.preloadCommonSprites(),
            ]);
            // 3. 注册并初始化所有业务模块与窗口映射
            ModuleRegistry.initAll();
            // 4. 打开登录窗口并标记应用进入就绪态
            await UIManager.showWindow(UIWindowConst.LoginUI);
            this.ready = true;
        } catch (err) {
            // 5. 捕获启动异常并输出错误日志及顶部错误提示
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
