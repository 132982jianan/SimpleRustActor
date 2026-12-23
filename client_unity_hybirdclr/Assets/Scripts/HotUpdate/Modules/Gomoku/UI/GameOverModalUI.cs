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

        /// <summary>初始化终局结算弹窗控件引用并绑定返回大厅按钮</summary>
        public override void OnInit()
        {
            // 1. 获取标题、原因、结算表格容器、行模板与返回大厅按钮引用
            _titleText = GetText(UIRefKeyConst.GameOverModal.TitleText);
            _reasonText = GetText(UIRefKeyConst.GameOverModal.ReasonText);
            _tableBody = GetTransform(UIRefKeyConst.GameOverModal.TableBody);
            _rowTemplate = GetGameObject(UIRefKeyConst.GameOverModal.RowTemplate);
            _returnLobbyBtn = GetButton(UIRefKeyConst.GameOverModal.ReturnLobbyBtn);

            // 2. 隐藏明细行模板并绑定返回大厅点击事件
            if (_rowTemplate != null) _rowTemplate.SetActive(false);

            AddClickListener(_returnLobbyBtn, GomokuCtrl.ReturnLobby);
        }

        /// <summary>弹窗显示时立即渲染本局终局胜负与结算明细</summary>
        public override void OnShow(object args = null)
        {
            // 1. 刷新终局结果标题、原因与双方明细行
            RefreshResult();
        }

        /// <summary>根据模型中的终局数据渲染胜负标题、终局原因及双方结算表格</summary>
        private void RefreshResult()
        {
            // 1. 读取终局数据，若为空则直接返回
            var over = GomokuModel.GameOver;
            if (over == null) return;

            // 2. 结合本方执色判断胜/负/和并更新标题与终局原因文案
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

            // 3. 清理旧行并按结算明细逐行实例化填充昵称、棋色、积分变动与最新资产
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
