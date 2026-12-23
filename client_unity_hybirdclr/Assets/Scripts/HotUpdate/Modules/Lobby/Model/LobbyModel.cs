namespace SimpleRustActor.HotUpdate.Modules.Lobby
{
    /*
     功能：大厅与快速匹配数据模型。
     */
    public static class LobbyModel
    {
        public static bool Matching { get; set; }
        public static int QueueSize { get; set; }

        /// <summary>重置大厅匹配状态与队列人数</summary>
        public static void Reset()
        {
            // 1. 清空排队标志与队列人数
            Matching = false;
            QueueSize = 0;
        }
    }
}
