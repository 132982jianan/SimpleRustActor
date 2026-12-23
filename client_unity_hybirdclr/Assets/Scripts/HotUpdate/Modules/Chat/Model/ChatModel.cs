using System;
using System.Collections.Generic;
using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Proto;

namespace SimpleRustActor.HotUpdate.Modules.Chat
{
    public sealed class ChatItemData
    {
        public long MsgUid;
        public long SenderId;
        public string SenderName;
        public string Content;
        public long Timestamp;
    }

    /*
     功能：房间聊天数据模型，按 Luban ChatHistoryLimit 上限维护近期房聊记录。
     */
    public static class ChatModel
    {
        private static readonly List<ChatItemData> MessageList = new List<ChatItemData>();

        public static IReadOnlyList<ChatItemData> Messages => MessageList;

        public static void Reset()
        {
            MessageList.Clear();
        }

        public static void SetHistory(IList<ChatMessage> rawList)
        {
            MessageList.Clear();
            if (rawList == null) return;

            for (int i = 0; i < rawList.Count; i++)
            {
                ChatMessage c = rawList[i];
                if (c == null) continue;
                MessageList.Add(new ChatItemData
                {
                    MsgUid = c.MsgUid != 0 ? c.MsgUid : i + 1,
                    SenderId = c.SenderId,
                    SenderName = c.SenderName ?? string.Empty,
                    Content = c.Content ?? string.Empty,
                    Timestamp = c.Timestamp,
                });
            }
            TrimToLimit();
        }

        public static void AppendMessage(ChatMessage msg)
        {
            if (msg == null) return;
            MessageList.Add(new ChatItemData
            {
                MsgUid = msg.MsgUid != 0 ? msg.MsgUid : MessageList.Count + 1,
                SenderId = msg.SenderId,
                SenderName = msg.SenderName ?? string.Empty,
                Content = msg.Content ?? string.Empty,
                Timestamp = msg.Timestamp,
            });
            TrimToLimit();
        }

        private static void TrimToLimit()
        {
            int limit = Math.Max(1, ConfigManager.Global?.ChatHistoryLimit ?? GameConst.FallbackChatHistoryLimit);
            while (MessageList.Count > limit)
            {
                MessageList.RemoveAt(0);
            }
        }
    }
}
