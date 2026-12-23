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
        public static void Init()
        {
            GomokuModel.Reset();

            EventBus.On<long>(EventConst.LoginEnterRoomEvent, OnEventLoginEnterRoom);
            EventBus.On<GomokuMatchSuccessPush>(EventConst.MatchSuccessEvent, OnEventMatchSuccess);
            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);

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

        public static void PlaceStone(int x, int y)
        {
            if (!GomokuModel.IsMyTurn()) return;
            if (GomokuModel.GetStoneAt(x, y) != GomokuPieceColor.GomokuPieceNone) return;
            GomokuApi.Move(x, y);
        }

        public static void Resign()
        {
            GomokuApi.Resign();
        }

        public static void OfferDraw()
        {
            GomokuApi.OfferDraw();
        }

        public static void RespondDraw(bool accept)
        {
            GomokuApi.RespondDraw(accept);
        }

        public static void ReturnLobby()
        {
            GomokuModel.Reset();
            LoginCtrl.SwitchScreen(ScreenConst.Lobby);
        }

        private static void OnEventLoginEnterRoom(long roomId)
        {
            if (GomokuModel.RoomId != roomId)
            {
                GomokuModel.Reset();
                GomokuModel.RoomId = roomId;
            }

            if (LoginModel.Screen != ScreenConst.Room)
            {
                LoginCtrl.SwitchScreen(ScreenConst.Room);
            }
            else
            {
                EventBus.Emit(EventConst.RoomUpdatedEvent);
            }
        }

        private static void OnEventMatchSuccess(GomokuMatchSuccessPush push)
        {
            if (push == null) return;
            if (GomokuModel.RoomId != push.RoomId)
            {
                GomokuModel.Reset();
                GomokuModel.RoomId = push.RoomId;
            }

            if (push.MyColor > 0)
            {
                GomokuModel.MyColor = (GomokuPieceColor)push.MyColor;
            }
            GomokuModel.GameOver = null;

            if (LoginModel.Screen != ScreenConst.Room)
            {
                LoginCtrl.SwitchScreen(ScreenConst.Room);
            }
            else
            {
                EventBus.Emit(EventConst.RoomUpdatedEvent);
            }
        }

        private static void OnEventSessionReset()
        {
            GomokuModel.Reset();
        }

        private static void OnMsgRoomSnapshotPush(GomokuRoomSnapshotPush snap)
        {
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

        private static void OnMsgMoveResp(GomokuMoveResp resp)
        {
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }
        }

        private static void OnMsgMovePush(GomokuMovePush push)
        {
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

            GomokuModel.CurrentTurn = push.NextTurn;
            GomokuModel.PendingDrawOfferBy = 0;
            GomokuModel.IncomingDrawFrom = null;
            UIManager.HideWindow(UIWindowConst.DrawOfferModalUI);
            EventBus.Emit(EventConst.RoomUpdatedEvent);
        }

        private static void OnMsgResignResp(GomokuResignResp resp)
        {
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }
        }

        private static void OnMsgDrawOfferResp(GomokuDrawOfferResp resp)
        {
            if (resp.Code == ErrorCode.ErrOk)
            {
                GomokuModel.PendingDrawOfferBy = PlayerModel.GetPlayerId();
                EventBus.Emit(EventConst.RoomUpdatedEvent);
                ToastManager.Show("求和请求已发出，等待对手回应...", ToastKindConst.Info);
                return;
            }
            ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
        }

        private static void OnMsgDrawOfferPush(GomokuDrawOfferPush push)
        {
            GomokuModel.PendingDrawOfferBy = push.FromPlayerId;
            GomokuModel.IncomingDrawFrom = new DrawOfferData
            {
                PlayerId = push.FromPlayerId,
                Nickname = !string.IsNullOrEmpty(push.FromNickname) ? push.FromNickname : "对手",
            };
            EventBus.Emit(EventConst.RoomUpdatedEvent);
            UIManager.ShowModal(UIWindowConst.DrawOfferModalUI);
        }

        private static void OnMsgDrawRespondResp(GomokuDrawRespondResp resp)
        {
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }
        }

        private static void OnMsgDrawResultPush(GomokuDrawResultPush push)
        {
            GomokuModel.PendingDrawOfferBy = 0;
            GomokuModel.IncomingDrawFrom = null;
            UIManager.HideWindow(UIWindowConst.DrawOfferModalUI);
            EventBus.Emit(EventConst.RoomUpdatedEvent);

            if (push.Accepted)
            {
                ToastManager.Show("双方协议和棋！", ToastKindConst.Ok);
            }
            else
            {
                ToastManager.Show("对手拒绝了求和请求，对局继续", ToastKindConst.Info);
            }
        }

        private static void OnMsgPlayerStatusPush(GomokuPlayerStatusPush push)
        {
            for (int i = 0; i < GomokuModel.Seats.Count; i++)
            {
                if (GomokuModel.Seats[i].PlayerId == push.PlayerId)
                {
                    GomokuModel.Seats[i].Online = push.Online;
                }
            }
            EventBus.Emit(EventConst.RoomUpdatedEvent);

            ToastManager.Show(
                push.Online ? "对手已重连回到棋局" : "对手暂时离线（对局保留，等待重连）",
                ToastKindConst.Info);
        }

        private static void OnMsgGameOverPush(GomokuGameOverPush push)
        {
            GomokuModel.Finished = true;
            GomokuModel.PendingDrawOfferBy = 0;
            GomokuModel.IncomingDrawFrom = null;
            UIManager.HideWindow(UIWindowConst.DrawOfferModalUI);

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

            EventBus.Emit(EventConst.RoomUpdatedEvent);
            UIManager.ShowModal(UIWindowConst.GameOverModalUI);
        }
    }
}
