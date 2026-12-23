using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using SimpleRustActor.HotUpdate.Proto;
using UnityEngine;
using UnityEngine.UI;

namespace SimpleRustActor.HotUpdate.Modules.Gomoku
{
    /*
     功能：五子棋终局结算弹窗纯 C# 视图，展示胜负结果、终局原因与双方积分/豆子明细。
     */
    public sealed class GameOverModalUI : BaseUI
    {
        private Text _titleText;
        private Text _reasonText;
        private Transform _tableBody;
        private GameObject _rowTemplate;
        private Button _returnLobbyBtn;

        public override void OnInit()
        {
            _titleText = GetText(UIRefKeyConst.GameOverModal.TitleText);
            _reasonText = GetText(UIRefKeyConst.GameOverModal.ReasonText);
            _tableBody = GetTransform(UIRefKeyConst.GameOverModal.TableBody);
            _rowTemplate = GetGameObject(UIRefKeyConst.GameOverModal.RowTemplate);
            _returnLobbyBtn = GetButton(UIRefKeyConst.GameOverModal.ReturnLobbyBtn);

            if (_rowTemplate != null) _rowTemplate.SetActive(false);

            AddClickListener(_returnLobbyBtn, GomokuCtrl.ReturnLobby);
        }

        public override void OnShow(object args = null)
        {
            RefreshResult();
        }

        private void RefreshResult()
        {
            var over = GomokuModel.GameOver;
            if (over == null) return;

            GomokuPieceColor myColor = GomokuModel.GetMyColor();
            if (_titleText != null)
            {
                if (over.WinnerColor == GomokuPieceColor.GomokuPieceNone) _titleText.text = "本局和棋";
                else if (over.WinnerColor == myColor) _titleText.text = "恭喜获胜！";
                else _titleText.text = "惜败一局";
            }
            if (_reasonText != null)
            {
                _reasonText.text = FormatUtil.FormatGameOverReason(over.Reason, GomokuModel.BoardSize);
            }

            if (_tableBody == null || _rowTemplate == null) return;
            ClearDynamicChildren(_tableBody, _rowTemplate.name);

            for (int i = 0; i < over.Details.Count; i++)
            {
                GomokuSettleDetail d = over.Details[i];
                GameObject rowGo = Object.Instantiate(_rowTemplate, _tableBody);
                rowGo.name = $"DetailRow_{i + 1}";
                rowGo.SetActive(true);

                var r = GetItemCollector(rowGo);
                if (r == null) continue;

                Text nameTxt = r.Get<Text>(UIRefKeyConst.GameOverModal.RowNameText);
                Text colorTxt = r.Get<Text>(UIRefKeyConst.GameOverModal.RowColorText);
                Text deltaTxt = r.Get<Text>(UIRefKeyConst.GameOverModal.RowScoreDeltaText);
                Text scoreTxt = r.Get<Text>(UIRefKeyConst.GameOverModal.RowNewScoreText);
                Text beansTxt = r.Get<Text>(UIRefKeyConst.GameOverModal.RowNewBeansText);

                if (nameTxt != null) nameTxt.text = d.Nickname;
                if (colorTxt != null) colorTxt.text = d.Color == GomokuPieceColor.GomokuPieceBlack ? "黑棋" : "白棋";
                if (deltaTxt != null) deltaTxt.text = FormatUtil.FormatSignedInt(d.ScoreDelta);
                if (scoreTxt != null) scoreTxt.text = d.NewScore.ToString();
                if (beansTxt != null) beansTxt.text = d.NewBeans.ToString();
            }
        }
    }
}
