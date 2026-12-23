namespace SimpleRustActor.HotUpdate.Constant
{
    /*
     功能：UI 窗口与 Resources Prefab 名称常量总表，UIPrefabBuilder 与 UIManager 编译期共享，消除字符串硬编码。
     */
    public static class UIWindowConst
    {
        // 主界面
        public const string LoginUI = "LoginUI";
        public const string LobbyUI = "LobbyUI";
        public const string GomokuRoomUI = "GomokuRoomUI";

        // 业务弹窗
        public const string DrawOfferModalUI = "DrawOfferModalUI";
        public const string GameOverModalUI = "GameOverModalUI";
        public const string ShopModalUI = "ShopModalUI";
        public const string RankModalUI = "RankModalUI";
        public const string ReplayModalUI = "ReplayModalUI";

        // 全局组件
        public const string ToastUI = "ToastUI";
        public const string WaitingUI = "WaitingUI";
    }
}
