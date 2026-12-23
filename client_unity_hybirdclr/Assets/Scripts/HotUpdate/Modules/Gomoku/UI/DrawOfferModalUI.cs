using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using UnityEngine.UI;

namespace SimpleRustActor.HotUpdate.Modules.Gomoku
{
    /*
     功能：对手求和确认弹窗纯 C# 视图。
     */
    public sealed class DrawOfferModalUI : BaseUI
    {
        private Text _descText;
        private Button _acceptBtn;
        private Button _rejectBtn;

        /// <summary>初始化求和确认弹窗控件引用并绑定同意/拒绝按钮点击事件</summary>
        public override void OnInit()
        {
            // 1. 绑定提示文本与同意/拒绝按钮引用
            _descText = GetText(UIRefKeyConst.DrawOfferModal.DescText);
            _acceptBtn = GetButton(UIRefKeyConst.DrawOfferModal.AcceptBtn);
            _rejectBtn = GetButton(UIRefKeyConst.DrawOfferModal.RejectBtn);

            // 2. 绑定同意和棋与拒绝和棋点击回调
            AddClickListener(_acceptBtn, () => GomokuCtrl.RespondDraw(true));
            AddClickListener(_rejectBtn, () => GomokuCtrl.RespondDraw(false));
        }

        /// <summary>弹窗显示时根据求和发起方昵称渲染确认文案</summary>
        public override void OnShow(object args = null)
        {
            // 1. 读取发起求和的对手昵称并写入提示文本
            string nick = GomokuModel.IncomingDrawFrom?.Nickname ?? "对手";
            if (_descText != null)
            {
                _descText.text = $"{nick} 请求与您协议和棋，是否同意？";
            }
        }
    }
}
