import { ConfigManager } from '../../../config/ConfigManager';
import { EventConst } from '../../../constant/EventConst';
import { NetConst } from '../../../constant/NetConst';
import { ToastKindConst } from '../../../constant/ToastKindConst';
import { UIWindowConst } from '../../../constant/UIWindowConst';
import { EventBus } from '../../../core/EventBus';
import { ToastManager } from '../../../core/ToastManager';
import { UIManager } from '../../../core/UIManager';
import { resolveErrorText } from '../../../net/ErrorText';
import { NetClient } from '../../../net/NetClient';
import { proto } from '../../../proto/game_proto';
import { RankApi } from '../api/RankApi';
import { RankModel } from '../model/RankModel';

/**
 * 全服双维度排行榜控制器：每条协议与事件一对一绑定独立 onXxx 方法。
 */
export class RankCtrl {
    private static instance: RankCtrl | null = null;

    /** 获取排行榜控制器单例 */
    public static getInstance(): RankCtrl {
        // 1. 懒加载创建并返回唯一实例
        if (!this.instance) {
            this.instance = new RankCtrl();
        }
        return this.instance;
    }

    /** 初始化排行榜协议监听与会话重置订阅 */
    public init(): void {
        // 1. 注册排行榜列表响应协议并订阅会话重置事件
        NetClient.register(proto.MsgId.MsgRankListResp, proto.RankListResp, this.onRankListResp, this);
        EventBus.on(EventConst.SessionResetEvent, this.onSessionReset, this);
    }

    /** 打开排行榜弹窗并拉取指定维度的榜单数据 */
    public async openRankModal(rankType: number = proto.RankType.RankScore): Promise<void> {
        // 1. 预设默认榜单维度、展示弹窗并请求最新排行数据
        RankModel.setRankType(rankType);
        await UIManager.showWindow(UIWindowConst.RankModalUI);
        this.fetchRank(rankType);
    }

    /** 切换榜单维度并立即重新拉取排行数据 */
    public switchRankType(rankType: number): void {
        // 1. 更新当前选中维度、先行刷新页签高亮并向服务端拉取新榜单
        RankModel.setRankType(rankType);
        EventBus.emit(EventConst.RankUpdatedEvent);
        this.fetchRank(rankType);
    }

    /** 关闭排行榜弹窗 */
    public closeRankModal(): void {
        // 1. 隐藏排行榜模态窗口
        UIManager.hideWindow(UIWindowConst.RankModalUI);
    }

    /** 处理排行榜查询响应并刷新模型与界面 */
    private async onRankListResp(resp: proto.RankListResp): Promise<void> {
        // 1. 失败时弹出错误提示并终止更新
        if ((resp.code ?? proto.ErrorCode.ErrOk) !== proto.ErrorCode.ErrOk) {
            await ToastManager.show(resolveErrorText(resp.code), ToastKindConst.Error);
            return;
        }
        // 2. 写入最新榜单条目与个人排名并派发刷新事件
        RankModel.applyResponse(resp);
        EventBus.emit(EventConst.RankUpdatedEvent);
    }

    /** 处理会话重置事件并清空排行榜模型 */
    private onSessionReset(): void {
        // 1. 重置本地排行榜缓存
        RankModel.reset();
    }

    /** 按榜单配置读取默认条数上限并发送查询请求 */
    private fetchRank(rankType: number): void {
        // 1. 读取配置表默认拉取人数上限后发送排行榜请求
        const topN = ConfigManager.getRank(rankType)?.defaultLimit ?? NetConst.DefaultRankLimitFallback;
        RankApi.sendRankList(rankType, topN);
    }
}
