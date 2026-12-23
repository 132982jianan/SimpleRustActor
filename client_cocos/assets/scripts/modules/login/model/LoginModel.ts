import { ScreenConst, ScreenName } from '../../../constant/ScreenConst';

/**
 * 登录与顶层页面路由状态模型。
 */
export class LoginModel {
    private static screen: ScreenName = ScreenConst.Login;
    private static loginName = '';
    private static portalUrl = '';
    private static loggingIn = false;

    /** 获取当前所处的顶层界面标识 */
    public static getScreen(): ScreenName {
        // 1. 返回当前页面路由状态
        return this.screen;
    }

    /** 设置当前顶层界面标识 */
    public static setScreen(next: ScreenName): void {
        // 1. 更新当前页面路由状态
        this.screen = next;
    }

    /** 获取当前缓存的登录账号名 */
    public static getLoginName(): string {
        // 1. 返回已记录的账号名
        return this.loginName;
    }

    /** 设置当前登录账号名 */
    public static setLoginName(name: string): void {
        // 1. 保存当前登录账号名
        this.loginName = name;
    }

    /** 获取当前缓存的入口 Portal 地址 */
    public static getPortalUrl(): string {
        // 1. 返回已记录的入口地址
        return this.portalUrl;
    }

    /** 设置入口 Portal 地址 */
    public static setPortalUrl(url: string): void {
        // 1. 保存入口地址字符串
        this.portalUrl = url;
    }

    /** 查询是否正处于登录握手中 */
    public static isLoggingIn(): boolean {
        // 1. 返回登录中标志位
        return this.loggingIn;
    }

    /** 设置是否正处于登录握手中 */
    public static setLoggingIn(v: boolean): void {
        // 1. 更新登录中标志位
        this.loggingIn = v;
    }

    /** 重置页面路由与登录中标志 */
    public static reset(): void {
        // 1. 恢复为登录页状态并取消登录中锁定
        this.screen = ScreenConst.Login;
        this.loggingIn = false;
    }
}
