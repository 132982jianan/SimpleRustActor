using SimpleRustActor.AOT.Constant;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Core;
using UnityEngine;
using UnityEngine.UI;

namespace SimpleRustActor.HotUpdate.Modules.Shop
{
    /*
     功能：棋亭商城弹窗纯 C# 视图，展示逻辑日期、货架商品与每日限购状态。
     */
    public sealed class ShopModalUI : BaseUI
    {
        private Button _backdropBtn;
        private Text _titleText;
        private Button _closeBtn;
        private Transform _shopGrid;
        private GameObject _cardTemplate;

        /// <summary>初始化商城弹窗控件引用并注册关闭点击与货架更新事件</summary>
        public override void OnInit()
        {
            // 1. 绑定遮罩、标题、关闭按钮、商品网格容器与卡片模板引用
            _backdropBtn = GetButton(UIRefKeyConst.ShopModal.BackdropBtn);
            _titleText = GetText(UIRefKeyConst.ShopModal.TitleText);
            _closeBtn = GetButton(UIRefKeyConst.ShopModal.CloseBtn);
            _shopGrid = GetTransform(UIRefKeyConst.ShopModal.ShopGrid);
            _cardTemplate = GetGameObject(UIRefKeyConst.ShopModal.CardTemplate);

            // 2. 隐藏商品卡片模板节点
            if (_cardTemplate != null) _cardTemplate.SetActive(false);

            // 3. 绑定弹窗关闭与商城货架更新监听
            AddClickListener(_backdropBtn, OnCloseClick);
            AddClickListener(_closeBtn, OnCloseClick);
            AddEventListener(EventConst.ShopUpdatedEvent, RefreshShelf);
        }

        /// <summary>弹窗显示时立即按当前商城缓存刷新商品列表</summary>
        public override void OnShow(object args = null)
        {
            // 1. 刷新标题逻辑日期与商品货架卡片
            RefreshShelf();
        }

        /// <summary>响应遮罩或关闭按钮点击，隐藏商城弹窗</summary>
        private void OnCloseClick()
        {
            // 1. 通知 UIManager 关闭商城窗口
            UIManager.HideWindow(UIWindowConst.ShopModalUI);
        }

        /// <summary>根据最新商城数据重建商品卡片网格与限购按钮状态</summary>
        private void RefreshShelf()
        {
            // 1. 更新弹窗标题中的当前上海逻辑日期
            if (_titleText != null)
            {
                string dayStr = !string.IsNullOrEmpty(ShopModel.Day) ? ShopModel.Day : TimeConst.InvalidTimePlaceholder;
                _titleText.text = $"棋亭商城 · 逻辑日 {dayStr}";
            }

            // 2. 校验网格容器与模板并清理旧的商品卡片
            if (_shopGrid == null || _cardTemplate == null) return;
            ClearDynamicChildren(_shopGrid, _cardTemplate.name);

            // 3. 遍历货架商品实例化卡片，绑定展示信息、限购进度与购买点击事件
            var items = ShopModel.Items;
            for (int i = 0; i < items.Count; i++)
            {
                ShopItemViewData item = items[i];
                GameObject cardGo = Object.Instantiate(_cardTemplate, _shopGrid);
                cardGo.name = $"ShopItem_{item.ShopId}";
                cardGo.SetActive(true);

                var r = GetItemCollector(cardGo);
                if (r == null) continue;

                Text nameTxt = r.Get<Text>(UIRefKeyConst.ShopModal.CardNameText);
                Text beansTxt = r.Get<Text>(UIRefKeyConst.ShopModal.CardBeansText);
                Text priceTxt = r.Get<Text>(UIRefKeyConst.ShopModal.CardPriceText);
                Text limitTxt = r.Get<Text>(UIRefKeyConst.ShopModal.CardLimitText);
                Button buyBtn = r.Get<Button>(UIRefKeyConst.ShopModal.CardBuyBtn);
                Text buyBtnText = r.Get<Text>(UIRefKeyConst.ShopModal.CardBuyBtnText);

                if (nameTxt != null) nameTxt.text = item.Name;
                if (beansTxt != null) beansTxt.text = $"+{item.Beans} 欢乐豆";
                if (priceTxt != null) priceTxt.text = FormatUtil.FormatPriceFen(item.PriceFen);
                if (limitTxt != null) limitTxt.text = $"今日 {item.Purchased}/{item.DailyLimit}";

                bool soldOut = item.Purchased >= item.DailyLimit;
                if (buyBtn != null)
                {
                    buyBtn.interactable = !soldOut;
                    ShopItemViewData captured = item;
                    buyBtn.onClick.AddListener(() => ShopCtrl.BuyItem(captured));
                }
                if (buyBtnText != null)
                {
                    if (soldOut) buyBtnText.text = "今日已领完";
                    else if (item.PriceFen == 0) buyBtnText.text = "免费领取";
                    else buyBtnText.text = "模拟购买";
                }
            }
        }
    }
}
