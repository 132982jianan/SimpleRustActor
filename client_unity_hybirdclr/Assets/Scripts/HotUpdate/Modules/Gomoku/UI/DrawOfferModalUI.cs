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

        public override void OnInit()
        {
            _descText = GetText(UIRefKeyConst.DrawOfferModal.DescText);
            _acceptBtn = GetButton(UIRefKeyConst.DrawOfferModal.AcceptBtn);
            _rejectBtn = GetButton(UIRefKeyConst.DrawOfferModal.RejectBtn);

            AddClickListener(_acceptBtn, () => GomokuCtrl.RespondDraw(true));
            AddClickListener(_rejectBtn, () => GomokuCtrl.RespondDraw(false));
        }

        public override void OnShow(object args = null)
        {
            string nick = GomokuModel.IncomingDrawFrom?.Nickname ?? "对手";
            if (_descText != null)
            {
                _descText.text = $"{nick} 请求与您协议和棋，是否同意？";
            }
        }
    }
}
