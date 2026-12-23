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

        /// <summary>清空当前房间聊天消息列表</summary>
        public static void Reset()
        {
            // 1. 清空内存中的消息集合
            MessageList.Clear();
        }

        /// <summary>使用房间快照中的历史消息重置本地聊天记录</summary>
        public static void SetHistory(IList<ChatMessage> rawList)
        {
            // 1. 先清空旧记录并判空保护
            MessageList.Clear();
            if (rawList == null) return;

            // 2. 遍历协议消息并转换为视图展示数据结构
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

            // 3. 按配置上限裁剪多余的早期记录
            TrimToLimit();
        }

        /// <summary>追加单条新收到的聊天消息并保持条数上限</summary>
        public static void AppendMessage(ChatMessage msg)
        {
            // 1. 判空保护
            if (msg == null) return;

            // 2. 构造聊天条目并追加到列表末尾
            MessageList.Add(new ChatItemData
            {
                MsgUid = msg.MsgUid != 0 ? msg.MsgUid : MessageList.Count + 1,
                SenderId = msg.SenderId,
                SenderName = msg.SenderName ?? string.Empty,
                Content = msg.Content ?? string.Empty,
                Timestamp = msg.Timestamp,
            });

            // 3. 按配置上限移除最旧记录
            TrimToLimit();
        }

        /// <summary>按全局配置的聊天历史条数上限裁剪早期消息</summary>
        private static void TrimToLimit()
        {
            // 1. 读取全局配置的聊天记录上限（至少保留 1 条）
            int limit = Math.Max(1, ConfigManager.Global?.ChatHistoryLimit ?? GameConst.FallbackChatHistoryLimit);

            // 2. 超出上限时循环移除队首最旧的消息
            while (MessageList.Count > limit)
            {
                MessageList.RemoveAt(0);
            }
        }
    }
}
