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

        public override void OnInit()
        {
            _backdropBtn = GetButton(UIRefKeyConst.ShopModal.BackdropBtn);
            _titleText = GetText(UIRefKeyConst.ShopModal.TitleText);
            _closeBtn = GetButton(UIRefKeyConst.ShopModal.CloseBtn);
            _shopGrid = GetTransform(UIRefKeyConst.ShopModal.ShopGrid);
            _cardTemplate = GetGameObject(UIRefKeyConst.ShopModal.CardTemplate);

            if (_cardTemplate != null) _cardTemplate.SetActive(false);

            AddClickListener(_backdropBtn, OnCloseClick);
            AddClickListener(_closeBtn, OnCloseClick);
            AddEventListener(EventConst.ShopUpdatedEvent, RefreshShelf);
        }

        public override void OnShow(object args = null)
        {
            RefreshShelf();
        }

        private void OnCloseClick()
        {
            UIManager.HideWindow(UIWindowConst.ShopModalUI);
        }

        private void RefreshShelf()
        {
            if (_titleText != null)
            {
                string dayStr = !string.IsNullOrEmpty(ShopModel.Day) ? ShopModel.Day : TimeConst.InvalidTimePlaceholder;
                _titleText.text = $"棋亭商城 · 逻辑日 {dayStr}";
            }

            if (_shopGrid == null || _cardTemplate == null) return;
            ClearDynamicChildren(_shopGrid, _cardTemplate.name);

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
