using System.Collections.Generic;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Chat
{
    /*
     功能：房间聊天控制器，负责发送房聊消息、接收新消息推送与同步房间快照历史记录。
     */
    public static class ChatCtrl
    {
        public static void Init()
        {
            ChatModel.Reset();

            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);
            NetClient.AddMsgListener<ChatSendResp>(OnMsgChatSendResp);
            NetClient.AddMsgListener<ChatMessagePush>(OnMsgChatMessagePush);
        }

        public static void LoadHistoryFromSnapshot(IList<ChatMessage> recentChats)
        {
            ChatModel.SetHistory(recentChats);
            EventBus.Emit(EventConst.ChatUpdatedEvent);
        }

        public static void SendRoomChat(string content)
        {
            string trimmed = FormatUtil.Trim(content);
            if (string.IsNullOrEmpty(trimmed)) return;
            ChatApi.SendRoomChat(trimmed);
        }

        private static void OnEventSessionReset()
        {
            ChatModel.Reset();
        }

        private static void OnMsgChatSendResp(ChatSendResp resp)
        {
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }
        }

        private static void OnMsgChatMessagePush(ChatMessagePush push)
        {
            if (push.Message == null) return;
            ChatModel.AppendMessage(push.Message);
            EventBus.Emit(EventConst.ChatUpdatedEvent);
        }
    }
}
