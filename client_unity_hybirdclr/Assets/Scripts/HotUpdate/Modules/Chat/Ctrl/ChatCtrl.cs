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
        /// <summary>初始化聊天模块数据并注册会话重置及聊天协议监听</summary>
        public static void Init()
        {
            // 1. 重置聊天数据模型
            ChatModel.Reset();

            // 2. 订阅会话重置事件与聊天发送回包、消息推送监听
            EventBus.On(EventConst.SessionResetEvent, OnEventSessionReset);
            NetClient.AddMsgListener<ChatSendResp>(OnMsgChatSendResp);
            NetClient.AddMsgListener<ChatMessagePush>(OnMsgChatMessagePush);
        }

        /// <summary>从房间快照中加载近期聊天历史并通知视图刷新</summary>
        public static void LoadHistoryFromSnapshot(IList<ChatMessage> recentChats)
        {
            // 1. 覆写聊天模型中的历史消息列表
            ChatModel.SetHistory(recentChats);

            // 2. 派发聊天更新事件驱动 UI 刷新
            EventBus.Emit(EventConst.ChatUpdatedEvent);
        }

        /// <summary>校验并发送房间聊天消息</summary>
        public static void SendRoomChat(string content)
        {
            // 1. 裁剪消息首尾空白并忽略空内容
            string trimmed = FormatUtil.Trim(content);
            if (string.IsNullOrEmpty(trimmed)) return;

            // 2. 调用聊天接口发送房间聊天请求
            ChatApi.SendRoomChat(trimmed);
        }

        /// <summary>处理会话重置事件，清空本地聊天缓存</summary>
        private static void OnEventSessionReset()
        {
            // 1. 清空聊天数据模型
            ChatModel.Reset();
        }

        /// <summary>处理聊天发送响应，发送失败时弹出错误提示</summary>
        private static void OnMsgChatSendResp(ChatSendResp resp)
        {
            // 1. 检查响应错误码并在非成功时展示错误 Toast
            if (resp.Code != ErrorCode.ErrOk)
            {
                ToastManager.Show(ErrorText.Get(resp.Code), ToastKindConst.Error);
            }
        }

        /// <summary>处理服务端下推的新聊天消息并通知界面刷新</summary>
        private static void OnMsgChatMessagePush(ChatMessagePush push)
        {
            // 1. 忽略空消息体推送
            if (push.Message == null) return;

            // 2. 追加新消息到聊天模型
            ChatModel.AppendMessage(push.Message);

            // 3. 派发聊天更新事件通知房间聊天视图
            EventBus.Emit(EventConst.ChatUpdatedEvent);
        }
    }
}
