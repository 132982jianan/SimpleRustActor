import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst } from '../../../constant/EventConst';
import { StorageKeyConst } from '../../../constant/StorageKeyConst';
import { UINodePathConst } from '../../../constant/UINodePathConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { BaseUI } from '../../../core/BaseUI';
import { FormatUtil } from '../../../core/FormatUtil';
import { StorageUtil } from '../../../core/StorageUtil';
import { LoginCtrl } from '../ctrl/LoginCtrl';
import { LoginModel } from '../model/LoginModel';

const P = UINodePathConst.Login;

/**
 * 登录界面视图控制器（绑定无脚本 LoginUI.prefab）。
 */
export class LoginUI extends BaseUI {
    /** 构造登录界面视图实例 */
    public constructor() {
        // 1. 绑定登录界面对应的窗口标识
        super(UIWindowConst.LoginUI);
    }

    /** 初始化按钮、输入框回车与登录状态事件绑定 */
    protected onInit(): void {
        // 1. 绑定登录按钮点击及账号/入口输入框回车提交事件
        this.bindClick(P.LoginBtn, () => this.submitLogin());
        this.bindEditReturn(P.AccountInput, () => this.submitLogin());
        this.bindEditReturn(P.PortalInput, () => this.submitLogin());
        // 2. 订阅登录状态变化事件以刷新按钮可用状态
        this.addEvent(EventConst.LoginStateChangedEvent, this.onLoginStateChanged);
    }

    /** 展示登录界面时回填默认区服文案与上次输入记录 */
    protected onShow(): void {
        // 1. 按全局配置渲染默认区服徽章与登录按钮文案
        const globalCfg = ConfigManager.global();
        this.getLabel(P.SectorBadgeText).string = `清风棋亭 · ${globalCfg.defaultSectorName}`;
        this.getLabel(P.LoginBtnText).string = `进入 ${globalCfg.defaultSectorName}棋亭`;

        // 2. 若账号输入框为空，则回填本地记录或生成默认随机账号名
        const savedAccount = StorageUtil.getString(StorageKeyConst.LastAccountName, '');
        const accountEdit = this.getEditBox(P.AccountInput);
        if (!accountEdit.string.trim()) {
            accountEdit.string = savedAccount || FormatUtil.generateDefaultAccountName();
        }

        // 3. 若入口地址输入框为空且本地有历史记录，则自动回填
        const savedPortal = StorageUtil.getString(StorageKeyConst.LastPortalUrl, '');
        const portalEdit = this.getEditBox(P.PortalInput);
        if (!portalEdit.string.trim() && savedPortal) {
            portalEdit.string = savedPortal;
        }

        // 4. 刷新登录按钮交互态与文本
        this.refreshButtonState();
    }

    /** 响应登录状态变更事件并刷新按钮状态 */
    private onLoginStateChanged(): void {
        // 1. 仅在当前窗口可见时刷新按钮状态
        if (this.isShowing()) {
            this.refreshButtonState();
        }
    }

    /** 根据是否处于登录中更新按钮禁用状态与文案 */
    private refreshButtonState(): void {
        // 1. 读取登录中状态并同步按钮可点击性
        const busy = LoginModel.isLoggingIn();
        const btn = this.getButton(P.LoginBtn);
        btn.interactable = !busy;
        // 2. 切换“正在连接”或区服进入文案
        const sectorName = ConfigManager.global().defaultSectorName;
        this.getLabel(P.LoginBtnText).string = busy ? '正在连接...' : `进入 ${sectorName}棋亭`;
    }

    /** 读取表单输入并提交给登录控制器发起登录 */
    private async submitLogin(): Promise<void> {
        // 1. 收集账号名与入口地址输入框内容
        const accountName = this.getEditBox(P.AccountInput).string;
        const portalUrl = this.getEditBox(P.PortalInput).string;
        // 2. 调用登录控制器执行登录流程
        await LoginCtrl.getInstance().login(accountName, portalUrl);
    }
}
