import { ConfigManager } from '../config/ConfigManager';
import { proto } from '../proto/game_proto';

const E = proto.ErrorCode;

/** 将协议 ErrorCode 枚举映射为面向用户的中文可读提示文案 */
export function resolveErrorText(code: number | null | undefined): string {
    // 1. 空值错误码直接兜底为未知错误
    if (code === null || code === undefined) {
        return '未知错误';
    }
    // 2. 按协议错误码枚举返回对应的中文提示（聊天字数上限动态取自 Luban 配置）
    switch (code) {
        case E.ErrOk:
            return '成功';
        case E.ErrUnknown:
            return '未知错误';
        case E.ErrInvalidParam:
            return '请求参数非法';
        case E.ErrNotLoggedIn:
            return '尚未登录';
        case E.ErrServerBusy:
            return '服务繁忙，请稍后再试';
        case E.LoginAlreadyLogin:
            return '账号已在其他设备登录，已触发互踢，请再次点击登录';
        case E.LoginInvalidAccount:
            return '登录账号名不合法';
        case E.LoginSectorNotFound:
            return '目标区服不存在';
        case E.BeanNotEnough:
            return '欢乐豆余额不足（可在商城免费领取或购买）';
        case E.MatchAlreadyInQueue:
            return '已在匹配队列中';
        case E.MatchNotInQueue:
            return '当前不在匹配队列中';
        case E.MatchAlreadyInRoom:
            return '当前正在对局中';
        case E.GomokuRoomNotFound:
            return '五子棋房间不存在或已结束';
        case E.GomokuNotYourTurn:
            return '尚未轮到你落子';
        case E.GomokuCellOccupied:
            return '该落点已有棋子';
        case E.GomokuOutOfBounds:
            return '落子坐标越界';
        case E.GomokuAlreadyFinished:
            return '对局已结束';
        case E.GomokuDrawAlreadyPending:
            return '已有待处理的求和请求';
        case E.GomokuDrawNoPending:
            return '当前没有待回应的求和请求';
        case E.ChatEmptyContent:
            return '聊天内容不能为空';
        case E.ChatTooLong:
            return `聊天内容超过 ${ConfigManager.global().chatMaxContentLen} 字上限`;
        case E.ChatNotInRoom:
            return '未在房间内无法发言';
        case E.ShopDailyLimit:
            return '今日限购次数已用完';
        case E.ShopOfferChanged:
            return '商品或日期已刷新，请确认后重试';
        case E.GomokuReplayUnavailable:
            return '棋谱已过期或无权查看';
        default:
            return `错误码 ${code}`;
    }
}
