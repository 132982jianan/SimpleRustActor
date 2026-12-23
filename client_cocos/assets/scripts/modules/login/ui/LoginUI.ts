import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst, EventName } from '../../../constant/EventConst';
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
    public constructor() {
        super(UIWindowConst.LoginUI);
    }

    protected onInit(): void {
        this.bindClick(P.LoginBtn, () => this.submitLogin());
        this.bindEditReturn(P.AccountInput, () => this.submitLogin());
        this.bindEditReturn(P.PortalInput, () => this.submitLogin());
        this.subscribeEvent(EventConst.LoginStateChangedEvent);
    }

    protected onShow(): void {
        const globalCfg = ConfigManager.global();
        this.getLabel(P.SectorBadgeText).string = `清风棋亭 · ${globalCfg.defaultSectorName}`;
        this.getLabel(P.LoginBtnText).string = `进入 ${globalCfg.defaultSectorName}棋亭`;

        const savedAccount = StorageUtil.getString(StorageKeyConst.LastAccountName, '');
        const accountEdit = this.getEditBox(P.AccountInput);
        if (!accountEdit.string.trim()) {
            accountEdit.string = savedAccount || FormatUtil.generateDefaultAccountName();
        }

        const savedPortal = StorageUtil.getString(StorageKeyConst.LastPortalUrl, '');
        const portalEdit = this.getEditBox(P.PortalInput);
        if (!portalEdit.string.trim() && savedPortal) {
            portalEdit.string = savedPortal;
        }

        this.refreshButtonState();
    }

    public onDomainEvent(eventName: EventName): void {
        if (eventName === EventConst.LoginStateChangedEvent && this.isShowing()) {
            this.refreshButtonState();
        }
    }

    private refreshButtonState(): void {
        const busy = LoginModel.isLoggingIn();
        const btn = this.getButton(P.LoginBtn);
        btn.interactable = !busy;
        const sectorName = ConfigManager.global().defaultSectorName;
        this.getLabel(P.LoginBtnText).string = busy ? '正在连接...' : `进入 ${sectorName}棋亭`;
    }

    private async submitLogin(): Promise<void> {
        const accountName = this.getEditBox(P.AccountInput).string;
        const portalUrl = this.getEditBox(P.PortalInput).string;
        await LoginCtrl.getInstance().login(accountName, portalUrl);
    }
}
