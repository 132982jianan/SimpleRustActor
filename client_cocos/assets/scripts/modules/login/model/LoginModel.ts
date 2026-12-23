import { ScreenConst, ScreenName } from '../../../constant/ScreenConst';

/**
 * 登录与顶层页面路由状态模型。
 */
export class LoginModel {
    private static screen: ScreenName = ScreenConst.Login;
    private static loginName = '';
    private static portalUrl = '';
    private static loggingIn = false;

    public static getScreen(): ScreenName {
        return this.screen;
    }

    public static setScreen(next: ScreenName): void {
        this.screen = next;
    }

    public static getLoginName(): string {
        return this.loginName;
    }

    public static setLoginName(name: string): void {
        this.loginName = name;
    }

    public static getPortalUrl(): string {
        return this.portalUrl;
    }

    public static setPortalUrl(url: string): void {
        this.portalUrl = url;
    }

    public static isLoggingIn(): boolean {
        return this.loggingIn;
    }

    public static setLoggingIn(v: boolean): void {
        this.loggingIn = v;
    }

    public static reset(): void {
        this.screen = ScreenConst.Login;
        this.loggingIn = false;
    }
}
