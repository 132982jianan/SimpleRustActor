import { NetConst } from '../../../constant/NetConst';
import { UINodePathConst } from '../../../constant/UINodePathConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { BaseUI } from '../../../core/BaseUI';
import { GomokuCtrl } from '../ctrl/GomokuCtrl';
import { GomokuModel } from '../model/GomokuModel';

const P = UINodePathConst.DrawOfferModal;

/**
 * 收到对手求和请求弹窗（绑定无脚本 DrawOfferModalUI.prefab）。
 */
export class DrawOfferModalUI extends BaseUI {
    public constructor() {
        super(UIWindowConst.DrawOfferModalUI);
    }

    protected onInit(): void {
        this.bindClick(P.AcceptBtn, () => GomokuCtrl.getInstance().respondDraw(true));
        this.bindClick(P.RejectBtn, () => GomokuCtrl.getInstance().respondDraw(false));
    }

    protected onShow(): void {
        const offer = GomokuModel.getIncomingDrawFrom();
        const name = offer?.nickname || NetConst.DefaultOpponentFallback;
        this.getLabel(P.MessageText).string = `「${name}」向你发起了求和请求，是否同意本局协议和棋？`;
    }
}
