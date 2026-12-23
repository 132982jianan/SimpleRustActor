using SimpleRustActor.AOT.Constant;
using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using UnityEngine;
using UnityEngine.UI;

namespace SimpleRustActor.HotUpdate.Modules.Login
{
    /*
     功能：登录界面纯 C# 视图，支持随机账号初始化、Portal 地址记忆、回车快捷登录与加载态反馈。
     */
    public sealed class LoginUI : BaseUI
    {
        private Text _subTitle;
        private InputField _accountInput;
        private InputField _portalInput;
        private Button _loginBtn;
        private Text _loginBtnText;

        public override void OnInit()
        {
            _subTitle = GetText(UIRefKeyConst.Login.SubTitleText);
            _accountInput = GetInput(UIRefKeyConst.Login.AccountInput);
            _portalInput = GetInput(UIRefKeyConst.Login.PortalInput);
            _loginBtn = GetButton(UIRefKeyConst.Login.LoginBtn);
            _loginBtnText = GetText(UIRefKeyConst.Login.LoginBtnText);

            int bSize = ConfigManager.Global?.BoardSize ?? GameConst.FallbackBoardSize;
            if (_subTitle != null)
            {
                _subTitle.text = $"RSA/AES 加密长连接 · {bSize}×{bSize} 无禁手 · 跨服无感重连";
            }

            InitDefaultInputs();

            AddClickListener(_loginBtn, OnLoginClick);
            AddInputEndEditListener(_accountInput, OnInputSubmit);
            AddInputEndEditListener(_portalInput, OnInputSubmit);
            AddEventListener(EventConst.LoginStateChangedEvent, RefreshState);
        }

        public override void OnShow(object args = null)
        {
            RefreshState();
        }

        private void OnInputSubmit(string _)
        {
            if (Input.GetKeyDown(KeyCode.Return) || Input.GetKeyDown(KeyCode.KeypadEnter))
            {
                OnLoginClick();
            }
        }

        private void OnLoginClick()
        {
            if (LoginModel.Loading) return;
            string name = _accountInput != null ? _accountInput.text : string.Empty;
            string portal = _portalInput != null ? _portalInput.text : string.Empty;
            LoginCtrl.Login(name, portal);
        }

        private void InitDefaultInputs()
        {
            if (_accountInput != null)
            {
                string saved = LoginModel.LoginName;
                if (string.IsNullOrEmpty(saved))
                {
                    int rnd = UnityEngine.Random.Range(GameConst.RandomAccountMinNumber, GameConst.RandomAccountMaxNumber + 1);
                    saved = $"{GameConst.RandomAccountPrefix}{rnd}";
                }
                _accountInput.text = saved;
            }

            if (_portalInput != null)
            {
                _portalInput.text = !string.IsNullOrEmpty(LoginModel.PortalUrl)
                    ? LoginModel.PortalUrl
                    : NetConst.DefaultPortalUrl;
            }
        }

        private void RefreshState()
        {
            string sectorName = ConfigManager.Global?.DefaultSectorName ?? GameConst.FallbackSectorName;
            if (_loginBtn != null)
            {
                _loginBtn.interactable = !LoginModel.Loading;
            }
            if (_loginBtnText != null)
            {
                _loginBtnText.text = LoginModel.Loading
                    ? $"正在握手并进入 {sectorName}..."
                    : $"进入 {sectorName} 棋亭";
            }
        }
    }
}
