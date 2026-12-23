using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Modules.Chat;
using SimpleRustActor.HotUpdate.Modules.Login;
using SimpleRustActor.HotUpdate.Modules.Player;
using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;
using UnityEngine;

namespace SimpleRustActor.HotUpdate.Modules.Gomoku
{
    /*
     功能：五子棋对弈控制器，负责房间全量快照恢复、落子广播、求和协商、认输、对手在线状态与终局结算弹窗。
     */
    public static class GomokuCtrl
    {
        /// <summary>初始化五子棋数据模型并注册领域事件与全部对局下行协议监听</summary>
        public static void Init()
        {
            // 1. 重置五子棋房间数据模型
            GomokuModel.Reset();

            // 2. 订阅重连入房、匹配成功与会话重置领域事件
            EventBus.On<long>(EventConst.LoginEnterRoomEvent, OnEventLoginEnterRoom);
            EventBus.On<GomokuMatchSuccessPush>(EventConst.MatchSuccessEvent, OnEventMatchSuccess);
            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);

            // 3. 注册房间快照、落子、认输、求和、在线状态及终局结算等下行消息监听
            NetClient.AddMsgListener<GomokuRoomSnapshotPush>(OnMsgRoomSnapshotPush);
            NetClient.AddMsgListener<GomokuMoveResp>(OnMsgMoveResp);
            NetClient.AddMsgListener<GomokuMovePush>(OnMsgMovePush);
            NetClient.AddMsgListener<GomokuResignResp>(OnMsgResignResp);
            NetClient.AddMsgListener<GomokuDrawOfferResp>(OnMsgDrawOfferResp);
            NetClient.AddMsgListener<GomokuDrawOfferPush>(OnMsgDrawOfferPush);
            NetClient.AddMsgListener<GomokuDrawRespondResp>(OnMsgDrawRespondResp);
            NetClient.AddMsgListener<GomokuDrawResultPush>(OnMsgDrawResultPush);
            NetClient.AddMsgListener<GomokuPlayerStatusPush>(OnMsgPlayerStatusPush);
            NetClient.AddMsgListener<GomokuGameOverPush>(OnMsgGameOverPush);
        }

        /// <summary>校验回合与空位合法性后发送落子请求</summary>
        public static void PlaceStone(int x, int y)
        {
            // 1. 校验当前是否轮到本方执手且目标交点无棋子
            if (!GomokuModel.IsMyTurn()) return;
            if (GomokuModel.GetStoneAt(x, y) != GomokuPieceColor.GomokuPieceNone) return;

            // 2. 发送落子坐标协议到服务端
            GomokuApi.Move(x, y);
        }

        /// <summary>向服务端发起认输请求</summary>
        public static void Resign()
        {
            // 1. 调用五子棋接口发送认输协议
            GomokuApi.Resign();
        }

        /// <summary>向服务端发起求和申请</summary>
        public static void OfferDraw()
        {
            // 1. 调用五子棋接口发送求和协议
            GomokuApi.OfferDraw();
        }

        /// <summary>向服务端发送同意或拒绝和棋的回应</summary>
        public static void RespondDraw(bool accept)
        {
            // 1. 调用五子棋接口发送求和回应协议
            GomokuApi.RespondDraw(accept);
        }

        /// <summary>清空当前对局房间状态并切回游戏大厅界面</summary>
        public static void ReturnLobby()
        {
            // 1. 重置五子棋房间模型
            GomokuModel.Reset();

            // 2. 切换主界面路由至大厅
            LoginCtrl.SwitchScreen(ScreenConst.Lobby);
        }

        /// <summary>处理登录后重连入房事件，预置房间 ID 并切至对弈界面</summary>
        private static void OnEventLoginEnterRoom(long roomId)
        {
            // 1. 若目标房间变更则先重置模型并记录新房间号
            if (GomokuModel.RoomId != roomId)
            {
                GomokuModel.Reset();
                GomokuModel.RoomId = roomId;
            }

            // 2. 若尚未处于房间界面则切屏，否则直接通知房间视图刷新
            if (LoginModel.Screen != ScreenConst.Room)
            {
                LoginCtrl.SwitchScreen(ScreenConst.Room);
            }
            else
            {
                EventBus.Emit(EventConst.RoomUpdatedEvent);
            }
        }

        /// <summary>处理匹配成功事件，记录房间号与分配棋色并进入对弈界面</summary>
        private static void OnEventMatchSuccess(GomokuMatchSuccessPush push)
        {
            // 1. 判空保护，房间变化时重置模型并写入新房间 ID
            if (push == null) return;
            if (GomokuModel.RoomId != push.RoomId)
            {
                GomokuModel.Reset();
                GomokuModel.RoomId = push.RoomId;
            }

            // 2. 预存本方黑白棋色并清除历史结算状态
            if (push.MyColor > 0)
            {
                GomokuModel.MyColor = (GomokuPieceColor)push.MyColor;
            }
            GomokuModel.GameOver = null;

            // 3. 切入房间界面或派发房间刷新事件
            if (LoginModel.Screen != ScreenConst.Room)
            {
                LoginCtrl.SwitchScreen(ScreenConst.Room);
            }
            else
            {
                EventBus.Emit(EventConst.RoomUpdatedEvent);
            }
        }

        /// <summary>处理会话重置事件，清空本地五子棋房间缓存</summary>
        private static void OnEventSessionReset()
        {
            // 1. 重置五子棋房间数据模型
            GomokuModel.Reset();
        }

        /// <summary>处理房间全量快照推送，完整恢复棋盘、座位、回合、求和状态与聊天历史</summary>
        private static void OnMsgRoomSnapshotPush(GomokuRoomSnapshotPush snap)
        {
            // 1. 读取配置兜底值，根据棋盘数组长度反推棋盘尺寸并重建网格数组
            int defaultSize = ConfigManager.Global?.BoardSize ?? GameConst.FallbackBoardSize;
            int initScore = ConfigManager.Global?.InitScore ?? GameConst.FallbackInitScore;

            GomokuModel.RoomId = snap.RoomId;
            int rawCount = snap.Board?.Count ?? 0;
            int inferred = rawCount > 0 ? Mathf.RoundToInt(Mathf.Sqrt(rawCount)) : defaultSize;
            GomokuModel.ResizeBoard(inferred > 0 ? inferred : defaultSize);

            if (snap.Board != null)
            {
                int len = Mathf.Min(GomokuModel.Board.Length, snap.Board.Count);
                for (int i = 0; i < len; i++)
                {
                    GomokuModel.Board[i] = (GomokuPieceColor)snap.Board[i];
                }
            }

            // 2. 同步双方玩家座位档案、执子颜色与在线状态
            GomokuModel.Seats.Clear();
            if (snap.Players != null)
            {
                for (int i = 0; i < snap.Players.Count; i++)
                {
                    var p = snap.Players[i];
                    if (p == null) continue;
                    var br = p.Brief;
                    GomokuModel.Seats.Add(new GomokuSeatData
                    {
                        PlayerId = br?.PlayerId ?? 0L,
                        Nickname = !string.IsNullOrEmpty(br?.Nickname) ? br.Nickname : "棋手",
                        Score = br != null ? br.Score : initScore,
                        Beans = br?.Beans ?? 0L,
                        Color = p.Color,
                        Online = p.Online,
                    });
                }
            }

            // 3. 恢复当前执手方、总手数、终局标志、待处理求和者及最后一手坐标
            GomokuModel.CurrentTurn = snap.CurrentTurn == GomokuPieceColor.GomokuPieceNone
                ? GomokuPieceColor.GomokuPieceBlack
                : snap.CurrentTurn;
            GomokuModel.TotalSteps = snap.TotalSteps;
            GomokuModel.Finished = snap.Finished;
            GomokuModel.PendingDrawOfferBy = snap.PendingDrawOfferBy;

            if (snap.LastMove != null && snap.LastMove.Step > 0)
            {
                GomokuModel.LastMove = new GomokuMovePoint
                {
                    Step = snap.LastMove.Step,
                    X = snap.LastMove.X,
                    Y = snap.LastMove.Y,
                    Color = snap.LastMove.Color,
                };
            }
            else
            {
                GomokuModel.LastMove = null;
            }

            // 4. 若存在对手发起的未回应求和，构建待确认求和弹窗数据
            long myId = PlayerModel.GetPlayerId();
            if (GomokuModel.PendingDrawOfferBy != 0 && myId != 0 && GomokuModel.PendingDrawOfferBy != myId)
            {
                string oppName = "对手";
                for (int i = 0; i < GomokuModel.Seats.Count; i++)
                {
                    if (GomokuModel.Seats[i].PlayerId == GomokuModel.PendingDrawOfferBy)
                    {
                        oppName = GomokuModel.Seats[i].Nickname;
                        break;
                    }
                }
                GomokuModel.IncomingDrawFrom = new DrawOfferData
                {
                    PlayerId = GomokuModel.PendingDrawOfferBy,
                    Nickname = oppName,
                };
            }
            else
            {
                GomokuModel.IncomingDrawFrom = null;
            }

            // 5. 恢复房间近期聊天记录、切入或刷新房间视图并同步求和弹窗显隐
            ChatCtrl.LoadHistoryFromSnapshot(snap.RecentChats);
            if (LoginModel.Screen != ScreenConst.Room)
            {
                LoginCtrl.SwitchScreen(ScreenConst.Room);
            }
            else
            {
                EventBus.Emit(EventConst.RoomUpdatedEvent);
            }

            if (GomokuModel.IncomingDrawFrom != null)
            {
                UIManager.ShowModal(UIWindowConst.DrawOfferModalUI);
            }
            else
            {
                UIManager.HideWindow(UIWindowConst.DrawOfferModalUI);
            }
        }

        /// <summary>处理落子请求响应，落子非法时弹出错误提示</summary>
        private static void OnMsgMoveResp(GomokuMoveResp resp)
        {
            // 1. 失败时根据错误码展示提示
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }
        }

        /// <summary>处理落子广播推送，更新棋盘、最新手数、回合方并清除挂起求和状态</summary>
        private static void OnMsgMovePush(GomokuMovePush push)
        {
            // 1. 写入新落子到棋盘网格并更新最后一手标记与总手数
            if (push.Move != null)
            {
                GomokuModel.SetStoneAt(push.Move.X, push.Move.Y, push.Move.Color);
                int step = push.Move.Step > 0 ? push.Move.Step : GomokuModel.TotalSteps + 1;
                GomokuModel.LastMove = new GomokuMovePoint
                {
                    Step = step,
                    X = push.Move.X,
                    Y = push.Move.Y,
                    Color = push.Move.Color,
                };
                GomokuModel.TotalSteps = step;
            }

            // 2. 切换下一回合执手方、清空未处理求和弹窗并刷新房间视图
            GomokuModel.CurrentTurn = push.NextTurn;
            GomokuModel.PendingDrawOfferBy = 0;
            GomokuModel.IncomingDrawFrom = null;
            UIManager.HideWindow(UIWindowConst.DrawOfferModalUI);
            EventBus.Emit(EventConst.RoomUpdatedEvent);
        }

        /// <summary>处理认输请求响应，失败时弹出错误提示</summary>
        private static void OnMsgResignResp(GomokuResignResp resp)
        {
            // 1. 检查响应错误码并在失败时提示
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }
        }

        /// <summary>处理发起求和响应，成功时标记待回应状态并禁用重复点击</summary>
        private static void OnMsgDrawOfferResp(GomokuDrawOfferResp resp)
        {
            // 1. 成功时记录本方为求和发起人、刷新房间按钮并弹出等待提示
            if (resp.Code == ErrorCode.ErrOk)
            {
                GomokuModel.PendingDrawOfferBy = PlayerModel.GetPlayerId();
                EventBus.Emit(EventConst.RoomUpdatedEvent);
                ToastManager.Show("求和请求已发出，等待对手回应...", ToastKindConst.Info);
                return;
            }

            // 2. 失败时展示错误原因
            ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
        }

        /// <summary>处理对手发起的求和推送，记录发起方信息并弹出确认弹窗</summary>
        private static void OnMsgDrawOfferPush(GomokuDrawOfferPush push)
        {
            // 1. 记录求和发起方 ID 与昵称到数据模型
            GomokuModel.PendingDrawOfferBy = push.FromPlayerId;
            GomokuModel.IncomingDrawFrom = new DrawOfferData
            {
                PlayerId = push.FromPlayerId,
                Nickname = !string.IsNullOrEmpty(push.FromNickname) ? push.FromNickname : "对手",
            };

            // 2. 刷新房间状态并打开求和确认模态窗
            EventBus.Emit(EventConst.RoomUpdatedEvent);
            UIManager.ShowModal(UIWindowConst.DrawOfferModalUI);
        }

        /// <summary>处理求和回应响应，失败时弹出错误提示</summary>
        private static void OnMsgDrawRespondResp(GomokuDrawRespondResp resp)
        {
            // 1. 响应非成功时展示错误 Toast
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }
        }

        /// <summary>处理求和协商结果推送，关闭确认弹窗并提示同意或拒绝结果</summary>
        private static void OnMsgDrawResultPush(GomokuDrawResultPush push)
        {
            // 1. 清空挂起求和状态、关闭求和弹窗并刷新房间界面
            GomokuModel.PendingDrawOfferBy = 0;
            GomokuModel.IncomingDrawFrom = null;
            UIManager.HideWindow(UIWindowConst.DrawOfferModalUI);
            EventBus.Emit(EventConst.RoomUpdatedEvent);

            // 2. 根据对手是否同意和棋弹出对应提示
            if (push.Accepted)
            {
                ToastManager.Show("双方协议和棋！", ToastKindConst.Ok);
            }
            else
            {
                ToastManager.Show("对手拒绝了求和请求，对局继续", ToastKindConst.Info);
            }
        }

        /// <summary>处理房间内玩家在线/离线状态变更推送并刷新座位卡片</summary>
        private static void OnMsgPlayerStatusPush(GomokuPlayerStatusPush push)
        {
            // 1. 匹配对应座位并更新其在线标志
            for (int i = 0; i < GomokuModel.Seats.Count; i++)
            {
                if (GomokuModel.Seats[i].PlayerId == push.PlayerId)
                {
                    GomokuModel.Seats[i].Online = push.Online;
                }
            }

            // 2. 刷新房间视图并弹出对手离线或重连提示
            EventBus.Emit(EventConst.RoomUpdatedEvent);

            ToastManager.Show(
                push.Online ? "对手已重连回到棋局" : "对手暂时离线（对局保留，等待重连）",
                ToastKindConst.Info);
        }

        /// <summary>处理对局终局结算推送，写入结算明细并弹出终局弹窗</summary>
        private static void OnMsgGameOverPush(GomokuGameOverPush push)
        {
            // 1. 标记对局结束、清除未决求和状态并隐藏求和弹窗
            GomokuModel.Finished = true;
            GomokuModel.PendingDrawOfferBy = 0;
            GomokuModel.IncomingDrawFrom = null;
            UIManager.HideWindow(UIWindowConst.DrawOfferModalUI);

            // 2. 组装终局结果与双方积分/豆子结算明细数据
            var data = new GameOverViewData
            {
                RoomId = push.RoomId,
                WinnerColor = push.WinnerColor,
                WinnerPlayerId = push.WinnerPlayerId,
                Reason = push.Reason,
            };
            if (push.Details != null)
            {
                data.Details.AddRange(push.Details);
            }
            GomokuModel.GameOver = data;

            // 3. 刷新房间终局态按钮并打开终局结算弹窗
            EventBus.Emit(EventConst.RoomUpdatedEvent);
            UIManager.ShowModal(UIWindowConst.GameOverModalUI);
        }
    }
}
