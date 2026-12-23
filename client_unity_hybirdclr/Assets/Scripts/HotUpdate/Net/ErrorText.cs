using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Net
{
    /*
     功能：服务端业务错误码中文文案映射（接入 Luban GlobalConfig.ChatMaxContentLen 动态拼装字数上限提示）。
     */
    public static class ErrorText
    {
        /// <summary>将服务端 ErrorCode 枚举转换为面向用户的中文错误提示</summary>
        public static string Get(ErrorCode code)
        {
            // 1. 读取配置表中的聊天最大字数上限，用于动态拼装超长提示
            int maxLen = ConfigManager.Global?.ChatMaxContentLen ?? GameConst.FallbackChatMaxContentLen;

            // 2. 按错误码枚举分支返回对应中文提示文案，未知错误回退展示数字码
            switch (code)
            {
                case ErrorCode.ErrOk: return "成功";
                case ErrorCode.ErrUnknown: return "未知错误";
                case ErrorCode.ErrInvalidParam: return "请求参数非法";
                case ErrorCode.ErrNotLoggedIn: return "尚未登录";
                case ErrorCode.ErrServerBusy: return "服务繁忙，请稍后再试";
                case ErrorCode.LoginAlreadyLogin: return "账号已在其他设备登录，已触发互踢，请再次点击登录";
                case ErrorCode.LoginInvalidAccount: return "登录账号名不合法";
                case ErrorCode.LoginSectorNotFound: return "目标区服不存在";
                case ErrorCode.BeanNotEnough: return "欢乐豆余额不足（可在商城免费领取或购买）";
                case ErrorCode.MatchAlreadyInQueue: return "已在匹配队列中";
                case ErrorCode.MatchNotInQueue: return "当前不在匹配队列中";
                case ErrorCode.MatchAlreadyInRoom: return "当前正在对局中";
                case ErrorCode.GomokuRoomNotFound: return "五子棋房间不存在或已结束";
                case ErrorCode.GomokuNotYourTurn: return "尚未轮到你落子";
                case ErrorCode.GomokuCellOccupied: return "该落点已有棋子";
                case ErrorCode.GomokuOutOfBounds: return "落子坐标越界";
                case ErrorCode.GomokuAlreadyFinished: return "对局已结束";
                case ErrorCode.GomokuDrawAlreadyPending: return "已有待处理的求和请求";
                case ErrorCode.GomokuDrawNoPending: return "当前没有待回应的求和请求";
                case ErrorCode.ChatEmptyContent: return "聊天内容不能为空";
                case ErrorCode.ChatTooLong: return $"聊天内容超过 {maxLen} 字上限";
                case ErrorCode.ChatNotInRoom: return "未在房间内无法发言";
                case ErrorCode.ShopDailyLimit: return "今日限购次数已用完";
                case ErrorCode.ShopOfferChanged: return "商品或日期已刷新，请确认后重试";
                case ErrorCode.GomokuReplayUnavailable: return "棋谱已过期或无权查看";
                default: return $"错误码 {(int)code}";
            }
        }
    }
}
