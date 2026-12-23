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
    /** 构造求和确认弹窗视图实例 */
    public constructor() {
        // 1. 绑定求和弹窗对应的窗口标识
        super(UIWindowConst.DrawOfferModalUI);
    }

    /** 初始化同意与拒绝按钮点击绑定 */
    protected onInit(): void {
        // 1. 分别绑定同意和棋与拒绝和棋按钮事件
        this.bindClick(P.AcceptBtn, () => GomokuCtrl.getInstance().respondDraw(true));
        this.bindClick(P.RejectBtn, () => GomokuCtrl.getInstance().respondDraw(false));
    }

    /** 展示弹窗时填充发起求和的对手昵称文案 */
    protected onShow(): void {
        // 1. 读取对手求和详情并渲染提示信息
        const offer = GomokuModel.getIncomingDrawFrom();
        const name = offer?.nickname || NetConst.DefaultOpponentFallback;
        this.getLabel(P.MessageText).string = `「${name}」向你发起了求和请求，是否同意本局协议和棋？`;
    }
}
