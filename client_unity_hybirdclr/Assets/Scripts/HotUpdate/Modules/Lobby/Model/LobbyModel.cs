namespace SimpleRustActor.HotUpdate.Modules.Lobby
{
    /*
     功能：大厅与快速匹配数据模型。
     */
    public static class LobbyModel
    {
        public static bool Matching { get; set; }
        public static int QueueSize { get; set; }

        public static void Reset()
        {
            Matching = false;
            QueueSize = 0;
        }
    }
}
