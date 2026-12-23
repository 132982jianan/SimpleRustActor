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

        /// <summary>初始化登录界面的控件引用、默认输入值及交互与事件监听</summary>
        public override void OnInit()
        {
            // 1. 绑定副标题、账号/Portal 输入框与登录按钮控件引用
            _subTitle = GetText(UIRefKeyConst.Login.SubTitleText);
            _accountInput = GetInput(UIRefKeyConst.Login.AccountInput);
            _portalInput = GetInput(UIRefKeyConst.Login.PortalInput);
            _loginBtn = GetButton(UIRefKeyConst.Login.LoginBtn);
            _loginBtnText = GetText(UIRefKeyConst.Login.LoginBtnText);

            // 2. 根据全局配置的棋盘尺寸渲染登录页副标题文案
            int bSize = ConfigManager.Global?.BoardSize ?? GameConst.FallbackBoardSize;
            if (_subTitle != null)
            {
                _subTitle.text = $"RSA/AES 加密长连接 · {bSize}×{bSize} 无禁手 · 跨服无感重连";
            }

            // 3. 填充默认账号名与 Portal 地址输入框
            InitDefaultInputs();

            // 4. 绑定登录按钮点击、输入框回车提交及登录状态变更事件
            AddClickListener(_loginBtn, OnLoginClick);
            AddInputEndEditListener(_accountInput, OnInputSubmit);
            AddInputEndEditListener(_portalInput, OnInputSubmit);
            AddEventListener(EventConst.LoginStateChangedEvent, RefreshState);
        }

        /// <summary>界面显示时刷新登录按钮的交互与文案状态</summary>
        public override void OnShow(object args = null)
        {
            // 1. 根据当前登录加载状态刷新界面控件
            RefreshState();
        }

        /// <summary>监听输入框结束编辑事件，按下回车键时触发登录</summary>
        private void OnInputSubmit(string _)
        {
            // 1. 判断是否通过主键盘或小键盘回车确认，若是则执行登录点击逻辑
            if (Input.GetKeyDown(KeyCode.Return) || Input.GetKeyDown(KeyCode.KeypadEnter))
            {
                OnLoginClick();
            }
        }

        /// <summary>响应登录按钮点击，读取输入内容并委托登录控制器发起登录</summary>
        private void OnLoginClick()
        {
            // 1. 防止在登录加载过程中重复触发
            if (LoginModel.Loading) return;

            // 2. 读取账号与 Portal 输入文本并调用登录流程
            string name = _accountInput != null ? _accountInput.text : string.Empty;
            string portal = _portalInput != null ? _portalInput.text : string.Empty;
            LoginCtrl.Login(name, portal);
        }

        /// <summary>初始化账号输入框（读取缓存或生成随机调试账号）与 Portal 地址输入框</summary>
        private void InitDefaultInputs()
        {
            // 1. 读取上次保存的账号名，若无历史记录则生成随机调试账号填充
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

            // 2. 填充持久化的 Portal 地址，缺省时使用默认地址
            if (_portalInput != null)
            {
                _portalInput.text = !string.IsNullOrEmpty(LoginModel.PortalUrl)
                    ? LoginModel.PortalUrl
                    : NetConst.DefaultPortalUrl;
            }
        }

        /// <summary>根据登录加载态更新登录按钮可点击状态及提示文本</summary>
        private void RefreshState()
        {
            // 1. 读取默认区服名称
            string sectorName = ConfigManager.Global?.DefaultSectorName ?? GameConst.FallbackSectorName;

            // 2. 同步按钮可交互状态与加载中/待机文案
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
