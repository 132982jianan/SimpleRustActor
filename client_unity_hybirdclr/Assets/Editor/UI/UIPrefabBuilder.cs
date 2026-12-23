using System.IO;
using SimpleRustActor.AOT;
using SimpleRustActor.AOT.Constant;
using SimpleRustActor.AOT.Core;
using SimpleRustActor.HotUpdate.Constant;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace SimpleRustActor.Editor.UI
{
    /*
     功能：一键生成 Boot.unity 与全部 10 个可编辑的 Assets/Resources/*.prefab。
          窗口名统一取自 UIWindowConst、控件引用 Key 统一取自 UIRefKeyConst、色值统一取自 UIThemeConst，
          Prefab 根节点仅挂载 AOT 层的 UIReferenceCollector，彻底解耦 Prefab 与 HotUpdate 纯 C# 视图代码。
     */
    public static class UIPrefabBuilder
    {
        private const string ResourcesDir = "Assets/Resources";
        private const string ScenesDir = "Assets/Scenes";
        private const string BootSceneName = "Boot.unity";
        private const string DefaultFontAssetPath = "Assets/Resources/Fonts/DefaultChineseFont.ttf";
        private const string RoundedRectSpritePath = "Assets/Resources/UI/RoundedRect12.png";
        private const string RoundedPillSpritePath = "Assets/Resources/UI/RoundedPill.png";

        private static readonly Color ColBgDeep = UIThemeConst.Hex(UIThemeConst.BgPrimaryHex);
        private static readonly Color ColTopBar = UIThemeConst.Hex(UIThemeConst.BgPrimaryHex, 0.95f);
        private static readonly Color ColCard = UIThemeConst.Hex(UIThemeConst.CardSurfaceHex, 0.96f);
        private static readonly Color ColCardSoft = UIThemeConst.Hex(UIThemeConst.BorderSubtleHex, 0.72f);
        private static readonly Color ColChip = new Color(1f, 1f, 1f, 0.07f);
        private static readonly Color ColInputBg = UIThemeConst.Hex(UIThemeConst.InputSurfaceHex, 0.92f);
        private static readonly Color ColBackdrop = new Color(0f, 0f, 0f, 0.68f);
        private static readonly Color ColGold = UIThemeConst.Hex(UIThemeConst.AccentAmberHex);
        private static readonly Color ColGoldLight = UIThemeConst.Hex(UIThemeConst.AccentAmberLightHex);
        private static readonly Color ColGoldSoft = UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.18f);
        private static readonly Color ColJade = UIThemeConst.Hex(UIThemeConst.AccentEmeraldHex);
        private static readonly Color ColDanger = UIThemeConst.Hex(UIThemeConst.DangerHex);
        private static readonly Color ColGhostBtn = new Color(1f, 1f, 1f, 0.11f);
        private static readonly Color ColTextPrimary = UIThemeConst.Hex(UIThemeConst.TextPrimaryHex);
        private static readonly Color ColTextSecondary = UIThemeConst.Hex(UIThemeConst.TextSecondaryHex);
        private static readonly Color ColTextMuted = UIThemeConst.Hex(UIThemeConst.TextMutedHex);
        private static readonly Color ColTextDark = UIThemeConst.Hex(UIThemeConst.TextDarkHex);
        private static readonly Color ColGobanGrid = UIThemeConst.Hex(UIThemeConst.GobanGridHex);

        private static Font _font;
        private static Sprite _roundedRectSprite;
        private static Sprite _roundedPillSprite;

        private static Font UiFont
        {
            get
            {
                if (_font == null) _font = LoadOrConfigureUiFontAsset();
                return _font;
            }
        }

        private static Sprite RoundedRectSprite
        {
            get
            {
                if (_roundedRectSprite == null)
                {
                    _roundedRectSprite = AssetDatabase.LoadAssetAtPath<Sprite>(RoundedRectSpritePath);
                }
                return _roundedRectSprite;
            }
        }

        private static Sprite RoundedPillSprite
        {
            get
            {
                if (_roundedPillSprite == null)
                {
                    _roundedPillSprite = AssetDatabase.LoadAssetAtPath<Sprite>(RoundedPillSpritePath);
                }
                return _roundedPillSprite;
            }
        }

        /// <summary>加载持久化中文字体资产并按需修正 TrueTypeFontImporter 动态配置</summary>
        private static Font LoadOrConfigureUiFontAsset()
        {
            // 1. 检查字体导入器设置，确保动态模式、关闭内嵌字库并同步中文字体回退链
            var importer = AssetImporter.GetAtPath(DefaultFontAssetPath) as TrueTypeFontImporter;
            if (importer != null)
            {
                bool dirty = false;
                if (importer.fontTextureCase != FontTextureCase.Dynamic)
                {
                    importer.fontTextureCase = FontTextureCase.Dynamic;
                    dirty = true;
                }
                if (importer.includeFontData)
                {
                    importer.includeFontData = false;
                    dirty = true;
                }
                if (!FontNamesEqual(importer.fontNames, UIThemeConst.PreferredChineseFonts))
                {
                    importer.fontNames = UIThemeConst.PreferredChineseFonts;
                    dirty = true;
                }
                if (dirty)
                {
                    importer.SaveAndReimport();
                }
            }

            // 2. 加载持久化字体资产，若缺失则回退至 Unity 内置字体
            Font assetFont = AssetDatabase.LoadAssetAtPath<Font>(DefaultFontAssetPath);
            if (assetFont != null)
            {
                return assetFont;
            }

            Debug.LogWarning($"[UIPrefabBuilder] 未找到持久化字体资产 {DefaultFontAssetPath}，回退使用内置字体");
            return Resources.GetBuiltinResource<Font>(UIThemeConst.BuiltinLegacyFontPath);
        }

        /// <summary>逐项比对两个字体名称数组是否完全一致</summary>
        private static bool FontNamesEqual(string[] actual, string[] expected)
        {
            // 1. 校验非空与长度一致性
            if (actual == null || expected == null || actual.Length != expected.Length) return false;

            // 2. 逐元素比对字体名称并返回结果
            for (int i = 0; i < actual.Length; i++)
            {
                if (actual[i] != expected[i]) return false;
            }
            return true;
        }

        /// <summary>一键重建 Boot 场景与全部 10 个核心 UI Prefab</summary>
        [MenuItem("Tools/SimpleRustActor/Rebuild Boot Scene & All UI Prefabs")]
        public static void BuildAll()
        {
            // 1. 确保输出目录存在并重置静态资源缓存
            EnsureDir(ResourcesDir);
            EnsureDir(ScenesDir);
            _font = null;
            _roundedRectSprite = null;
            _roundedPillSprite = null;

            // 2. 依次生成全部 10 个 UI Prefab 与 Boot.unity 启动场景
            BuildLoginUI();
            BuildLobbyUI();
            BuildGomokuRoomUI();
            BuildDrawOfferModalUI();
            BuildGameOverModalUI();
            BuildShopModalUI();
            BuildRankModalUI();
            BuildReplayModalUI();
            BuildToastUI();
            BuildWaitingUI();
            BuildBootScene();

            // 3. 保存并刷新 AssetDatabase，输出构建完成日志
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("[UIPrefabBuilder] Boot.unity 与全部 10 个 UI Prefab（含 UIReferenceCollector）生成完毕！");
        }

        /// <summary>生成仅包含主相机、EventSystem 与 Main 启动对象的 Boot.unity 场景</summary>
        private static void BuildBootScene()
        {
            // 1. 创建空白场景并搭建正交主相机与音频监听器
            Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            var camGo = new GameObject("Main Camera");
            var cam = camGo.AddComponent<Camera>();
            cam.clearFlags = CameraClearFlags.SolidColor;
            cam.backgroundColor = ColBgDeep;
            cam.orthographic = true;
            cam.tag = "MainCamera";
            camGo.AddComponent<AudioListener>();

            // 2. 创建 UI 事件系统与挂载 Main 脚本的启动节点
            var esGo = new GameObject("EventSystem");
            esGo.AddComponent<EventSystem>();
            esGo.AddComponent<StandaloneInputModule>();

            var mainGo = new GameObject("Main");
            mainGo.AddComponent<Main>();

            // 3. 保存 Boot.unity 并将其设为 BuildSettings 唯一启用场景
            string scenePath = $"{ScenesDir}/{BootSceneName}";
            EditorSceneManager.SaveScene(scene, scenePath);
            EditorBuildSettings.scenes = new[]
            {
                new EditorBuildSettingsScene(scenePath, true)
            };
        }

        // ==================== 1. LoginUI ====================

        /// <summary>构建登录界面 LoginUI Prefab 并登记全部控件引用</summary>
        private static void BuildLoginUI()
        {
            // 1. 创建窗口根节点、全屏背景与居中登录卡片容器
            GameObject root = CreateWindowRoot(UIWindowConst.LoginUI, out RectTransform cover, out UIReferenceCollector refs);
            AddFullBg(cover, ColBgDeep);

            RectTransform card = CreatePanel(cover, "Card", ColCard, new Vector2(460, 444));
            AddOutline(card.gameObject, UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.35f), 1.5f);
            var vlg = card.gameObject.AddComponent<VerticalLayoutGroup>();
            vlg.padding = new RectOffset(36, 36, 32, 32);
            vlg.spacing = 10;
            vlg.childControlWidth = true;
            vlg.childControlHeight = true;
            vlg.childForceExpandWidth = true;
            vlg.childForceExpandHeight = false;

            // 2. 构建顶部架构徽章、主标题与副标题文案
            RectTransform badgeRow = CreateRect(card, "BadgeRow", new Vector2(0, 28));
            AddLayoutElement(badgeRow.gameObject, 28);
            var badgeHlg = badgeRow.gameObject.AddComponent<HorizontalLayoutGroup>();
            badgeHlg.childAlignment = TextAnchor.MiddleLeft;
            badgeHlg.childControlWidth = true;
            badgeHlg.childControlHeight = true;
            badgeHlg.childForceExpandWidth = false;
            badgeHlg.childForceExpandHeight = false;
            RectTransform badge = CreatePill(
                badgeRow,
                "Badge",
                "BadgeText",
                "SimpleRustActor · Tokio Actor 集群 + Unity HybridCLR",
                ColGoldSoft,
                ColGoldLight,
                348,
                28,
                out Text badgeText);
            badgeText.fontStyle = FontStyle.Bold;
            AddLayoutElement(badge.gameObject, 28, 348, 28, 348);

            Text title = CreateText(card, "TitleText", "清风棋亭 · 经典五子棋", 28, ColTextPrimary, TextAnchor.MiddleLeft, true);
            title.horizontalOverflow = HorizontalWrapMode.Overflow;
            AddLayoutElement(title.gameObject, 40);

            Text sub = CreateText(card, UIRefKeyConst.Login.SubTitleText, "RSA/AES 加密长连接 · 无禁手 · 跨服无感重连", 13, ColTextMuted, TextAnchor.MiddleLeft, false);
            sub.horizontalOverflow = HorizontalWrapMode.Overflow;
            AddLayoutElement(sub.gameObject, 22);

            var topGap = CreateRect(card, "TopGap", Vector2.zero);
            AddLayoutElement(topGap.gameObject, 4);

            // 3. 构建账号输入、Portal 地址输入与登录提交按钮
            RectTransform accGroup = CreateFieldGroup(card, "AccountField", "AccountLabel", "棋手账号名（调试登录）", out _);
            InputField accInput = CreateInputField(accGroup, UIRefKeyConst.Login.AccountInput, "输入任意账号名即可建档", 42);
            accInput.characterLimit = GameConst.AccountMaxLength;

            RectTransform portalGroup = CreateFieldGroup(card, "PortalField", "PortalLabel", $"Portal 地址（默认 {NetConst.DefaultPortalUrl}）", out _);
            InputField portalInput = CreateInputField(portalGroup, UIRefKeyConst.Login.PortalInput, $"例如 {NetConst.DefaultPortalUrl}", 42);

            var spacer = CreateRect(card, "Spacer", Vector2.zero);
            AddLayoutElement(spacer.gameObject, 6);

            Button loginBtn = CreateButton(card, UIRefKeyConst.Login.LoginBtn, "进入棋亭", ColGold, ColTextDark, 48, 16, true, out Text loginBtnText);
            AddLayoutElement(loginBtn.gameObject, 48);

            // 4. 写入 UIReferenceCollector 语义引用并保存为 Prefab
            refs.SetEntry(UIRefKeyConst.Login.SubTitleText, sub);
            refs.SetEntry(UIRefKeyConst.Login.AccountInput, accInput);
            refs.SetEntry(UIRefKeyConst.Login.PortalInput, portalInput);
            refs.SetEntry(UIRefKeyConst.Login.LoginBtn, loginBtn);
            refs.SetEntry(UIRefKeyConst.Login.LoginBtnText, loginBtnText);

            SavePrefab(root, UIWindowConst.LoginUI);
        }

        /// <summary>创建带标题标签的纵向表单字段容器</summary>
        private static RectTransform CreateFieldGroup(Transform parent, string groupName, string labelName, string labelContent, out Text labelText)
        {
            // 1. 创建字段组节点并挂载纵向自动布局组件
            RectTransform group = CreateRect(parent, groupName, new Vector2(0, 68));
            AddLayoutElement(group.gameObject, 68);
            var gVlg = group.gameObject.AddComponent<VerticalLayoutGroup>();
            gVlg.spacing = 6;
            gVlg.childControlWidth = true;
            gVlg.childControlHeight = true;
            gVlg.childForceExpandWidth = true;
            gVlg.childForceExpandHeight = false;

            // 2. 创建字段标签文本并返回字段组 RectTransform
            labelText = CreateText(group, labelName, labelContent, 13, ColTextSecondary, TextAnchor.MiddleLeft, false);
            labelText.horizontalOverflow = HorizontalWrapMode.Overflow;
            AddLayoutElement(labelText.gameObject, 20);
            return group;
        }

        // ==================== 2. LobbyUI ====================

        /// <summary>构建主大厅界面 LobbyUI Prefab 并登记全部控件引用</summary>
        private static void BuildLobbyUI()
        {
            // 1. 创建大厅根节点、全屏底色及顶栏品牌、区服、时钟与玩家属性条
            GameObject root = CreateWindowRoot(UIWindowConst.LobbyUI, out RectTransform cover, out UIReferenceCollector refs);
            AddFullBg(cover, ColBgDeep);

            CreateTopBar(cover, out RectTransform left, out RectTransform right);
            Text logo = CreateText(left, "LogoText", "清风棋亭", 22, ColGold, TextAnchor.MiddleLeft, true);
            logo.horizontalOverflow = HorizontalWrapMode.Overflow;
            AddLayoutElement(logo.gameObject, 36, 104, 36, 104);

            RectTransform sectorPill = CreatePill(left, "SectorPill", UIRefKeyConst.Lobby.SectorText, GameConst.FallbackSectorName, ColChip, ColTextSecondary, 56, 30, out Text sectorText);
            AddLayoutElement(sectorPill.gameObject, 30, 56, 30, 56);

            RectTransform clockPill = CreatePill(left, "ClockPill", UIRefKeyConst.Lobby.ClockText, $"逻辑时钟 {TimeConst.InvalidTimePlaceholder}", ColChip, ColTextSecondary, 248, 30, out Text clockText);
            AddLayoutElement(clockPill.gameObject, 30, 248, 30, 248);

            Text nickVal = CreateStatChip(right, "NicknameChip", "棋手", TimeConst.InvalidTimePlaceholder, ColTextPrimary, 108);
            Text beansVal = CreateStatChip(right, "BeansChip", "欢乐豆", "0", ColGoldLight, 108);
            Text scoreVal = CreateStatChip(right, "ScoreChip", "积分", GameConst.FallbackInitScore.ToString(), ColJade, 96);
            Text statsVal = CreateStatChip(right, "StatsChip", "战绩", "0胜 0负 0和", ColTextPrimary, 152);
            Button logoutBtn = CreateButton(right, UIRefKeyConst.Lobby.LogoutBtn, "退出", ColGhostBtn, ColTextPrimary, 34, 14, true, out _);
            AddLayoutElement(logoutBtn.gameObject, 34, 72, 34, 72);

            // 2. 构建主区域中的快速匹配核心卡片与排队状态栏
            RectTransform body = CreateRect(cover, "Body", Vector2.zero);
            body.anchorMin = new Vector2(0.5f, 0.5f);
            body.anchorMax = new Vector2(0.5f, 0.5f);
            body.sizeDelta = new Vector2(960, 520);
            body.anchoredPosition = new Vector2(0, -24);
            var bodyVlg = body.gameObject.AddComponent<VerticalLayoutGroup>();
            bodyVlg.spacing = 24;
            bodyVlg.childControlWidth = true;
            bodyVlg.childControlHeight = true;
            bodyVlg.childForceExpandWidth = true;
            bodyVlg.childForceExpandHeight = false;

            RectTransform hero = CreatePanel(body, "HeroCard", ColCard, new Vector2(960, 290));
            AddLayoutElement(hero.gameObject, 290);
            AddOutline(hero.gameObject, UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.30f), 1.5f);
            var heroVlg = hero.gameObject.AddComponent<VerticalLayoutGroup>();
            heroVlg.padding = new RectOffset(40, 40, 32, 32);
            heroVlg.spacing = 14;
            heroVlg.childAlignment = TextAnchor.MiddleCenter;
            heroVlg.childControlWidth = true;
            heroVlg.childControlHeight = true;
            heroVlg.childForceExpandWidth = false;
            heroVlg.childForceExpandHeight = false;

            RectTransform orn = CreatePill(hero, "Ornament", "Text", "五子连珠", ColGoldSoft, ColGoldLight, 110, 28, out _);
            AddLayoutElement(orn.gameObject, 28, 110, 28, 110);

            Text heroTitle = CreateText(hero, "TitleText", "经典五子棋 · 双人快速匹配", 28, ColTextPrimary, TextAnchor.MiddleCenter, true);
            AddLayoutElement(heroTitle.gameObject, 38, 700);

            Text heroDesc = CreateText(hero, UIRefKeyConst.Lobby.HeroDescText, "标准棋盘 · 随机黑白 · 黑棋先手无禁手", 14, ColTextSecondary, TextAnchor.MiddleCenter, false);
            AddLayoutElement(heroDesc.gameObject, 28, 860);

            Button startBtn = CreateButton(hero, UIRefKeyConst.Lobby.StartMatchBtn, "开始快速匹配", ColGold, ColTextDark, 50, 17, true, out Text startBtnText);
            AddLayoutElement(startBtn.gameObject, 50, 320, 50, 320);

            RectTransform matchingBox = CreatePanel(hero, UIRefKeyConst.Lobby.MatchingBox, ColInputBg, new Vector2(560, 56));
            AddLayoutElement(matchingBox.gameObject, 56, 560, 56, 560);
            var mHlg = matchingBox.gameObject.AddComponent<HorizontalLayoutGroup>();
            mHlg.padding = new RectOffset(20, 16, 8, 8);
            mHlg.spacing = 16;
            mHlg.childAlignment = TextAnchor.MiddleCenter;
            mHlg.childControlWidth = true;
            mHlg.childControlHeight = true;
            mHlg.childForceExpandWidth = false;
            mHlg.childForceExpandHeight = false;
            Text qTxt = CreateText(matchingBox, UIRefKeyConst.Lobby.QueueText, "正在匹配棋友...", 15, ColGoldLight, TextAnchor.MiddleLeft, false);
            qTxt.horizontalOverflow = HorizontalWrapMode.Overflow;
            var qLe = AddLayoutElement(qTxt.gameObject, 36, -1, 36, 300);
            qLe.flexibleWidth = 1f;
            Button cancelBtn = CreateButton(matchingBox, UIRefKeyConst.Lobby.CancelMatchBtn, "取消匹配并退豆", ColDanger, Color.white, 36, 14, true, out _);
            AddLayoutElement(cancelBtn.gameObject, 36, 152, 36, 152);
            matchingBox.gameObject.SetActive(false);

            // 3. 构建底部商城、排行榜、棋谱回放三张快捷功能入口卡片
            RectTransform quickGrid = CreateRect(body, "QuickGrid", new Vector2(960, 170));
            AddLayoutElement(quickGrid.gameObject, 170);
            var qHlg = quickGrid.gameObject.AddComponent<HorizontalLayoutGroup>();
            qHlg.spacing = 18;
            qHlg.childControlWidth = true;
            qHlg.childControlHeight = true;
            qHlg.childForceExpandWidth = true;
            qHlg.childForceExpandHeight = true;

            Button shopBtn = CreateFeatureCard(quickGrid, UIRefKeyConst.Lobby.ShopCardBtn, "[商城]", "棋亭商城", "每日免费领豆 · 模拟购豆", out _, out Text shopSub);
            Button rankBtn = CreateFeatureCard(quickGrid, UIRefKeyConst.Lobby.RankCardBtn, "[榜单]", "双维度排行榜", "Redis ZSet 积分榜 / 豆子榜", out _, out _);
            Button replayBtn = CreateFeatureCard(quickGrid, UIRefKeyConst.Lobby.ReplayCardBtn, "[棋谱]", "棋谱回放", "复盘近期终局对弈", out Text replayTitle, out Text replaySub);

            // 4. 登记全部语义控件引用并保存 Prefab
            refs.SetEntry(UIRefKeyConst.Lobby.SectorText, sectorText);
            refs.SetEntry(UIRefKeyConst.Lobby.ClockText, clockText);
            refs.SetEntry(UIRefKeyConst.Lobby.NicknameText, nickVal);
            refs.SetEntry(UIRefKeyConst.Lobby.BeansText, beansVal);
            refs.SetEntry(UIRefKeyConst.Lobby.ScoreText, scoreVal);
            refs.SetEntry(UIRefKeyConst.Lobby.StatsText, statsVal);
            refs.SetEntry(UIRefKeyConst.Lobby.LogoutBtn, logoutBtn);
            refs.SetEntry(UIRefKeyConst.Lobby.HeroDescText, heroDesc);
            refs.SetEntry(UIRefKeyConst.Lobby.StartMatchBtn, startBtn);
            refs.SetEntry(UIRefKeyConst.Lobby.StartMatchBtnText, startBtnText);
            refs.SetEntry(UIRefKeyConst.Lobby.MatchingBox, matchingBox.gameObject);
            refs.SetEntry(UIRefKeyConst.Lobby.QueueText, qTxt);
            refs.SetEntry(UIRefKeyConst.Lobby.CancelMatchBtn, cancelBtn);
            refs.SetEntry(UIRefKeyConst.Lobby.ShopCardBtn, shopBtn);
            refs.SetEntry(UIRefKeyConst.Lobby.ShopCardSubText, shopSub);
            refs.SetEntry(UIRefKeyConst.Lobby.RankCardBtn, rankBtn);
            refs.SetEntry(UIRefKeyConst.Lobby.ReplayCardBtn, replayBtn);
            refs.SetEntry(UIRefKeyConst.Lobby.ReplayCardTitleText, replayTitle);
            refs.SetEntry(UIRefKeyConst.Lobby.ReplayCardSubText, replaySub);

            SavePrefab(root, UIWindowConst.LobbyUI);
        }

        // ==================== 3. GomokuRoomUI ====================

        /// <summary>构建五子棋对局房间界面 GomokuRoomUI Prefab 并登记全部控件引用</summary>
        private static void BuildGomokuRoomUI()
        {
            // 1. 创建房间根节点与顶栏状态指示、操作按钮（求和/认输/返回大厅）
            GameObject root = CreateWindowRoot(UIWindowConst.GomokuRoomUI, out RectTransform cover, out UIReferenceCollector refs);
            AddFullBg(cover, ColBgDeep);

            CreateTopBar(cover, out RectTransform left, out RectTransform right);
            Text roomTitle = CreateText(left, UIRefKeyConst.GomokuRoom.RoomTitleText, "房间 #0", 20, ColGold, TextAnchor.MiddleLeft, true);
            roomTitle.horizontalOverflow = HorizontalWrapMode.Overflow;
            AddLayoutElement(roomTitle.gameObject, 34, -1, 34, 110);

            RectTransform turnBadge = CreatePill(left, "TurnBadge", UIRefKeyConst.GomokuRoom.TurnText, "等待对局开始...", ColChip, ColTextPrimary, 260, 32, out Text turnText);
            AddLayoutElement(turnBadge.gameObject, 32, 260, 32, 260);

            RectTransform stepPill = CreatePill(left, "StepPill", UIRefKeyConst.GomokuRoom.StepText, "第 0 手", ColChip, ColTextSecondary, 90, 30, out Text stepText);
            AddLayoutElement(stepPill.gameObject, 30, 90, 30, 90);

            Button drawBtn = CreateButton(right, UIRefKeyConst.GomokuRoom.OfferDrawBtn, "求和", ColGhostBtn, ColTextPrimary, 36, 14, true, out _);
            AddLayoutElement(drawBtn.gameObject, 36, 86, 36, 86);
            Button resignBtn = CreateButton(right, UIRefKeyConst.GomokuRoom.ResignBtn, "认输", ColDanger, Color.white, 36, 14, true, out _);
            AddLayoutElement(resignBtn.gameObject, 36, 86, 36, 86);
            Button backBtn = CreateButton(right, UIRefKeyConst.GomokuRoom.ReturnLobbyBtn, "返回大厅", ColGold, ColTextDark, 36, 14, true, out _);
            AddLayoutElement(backBtn.gameObject, 36, 110, 36, 110);
            backBtn.gameObject.SetActive(false);

            // 2. 构建左侧主舞台：双方座位卡、木纹棋盘底图与交叉点交互层
            RectTransform mainArea = CreateRect(cover, "MainArea", Vector2.zero);
            mainArea.anchorMin = new Vector2(0, 0);
            mainArea.anchorMax = new Vector2(1, 1);
            mainArea.offsetMin = new Vector2(28, 16);
            mainArea.offsetMax = new Vector2(-28, -74);

            RectTransform boardStage = CreateRect(mainArea, "BoardStage", Vector2.zero);
            boardStage.anchorMin = new Vector2(0, 0);
            boardStage.anchorMax = new Vector2(1, 1);
            boardStage.offsetMin = Vector2.zero;
            boardStage.offsetMax = new Vector2(-360, 0);
            var stageVlg = boardStage.gameObject.AddComponent<VerticalLayoutGroup>();
            stageVlg.spacing = 12;
            stageVlg.childAlignment = TextAnchor.MiddleCenter;
            stageVlg.childControlWidth = true;
            stageVlg.childControlHeight = true;
            stageVlg.childForceExpandWidth = false;
            stageVlg.childForceExpandHeight = false;

            RectTransform playersStrip = CreateRect(boardStage, "PlayersStrip", new Vector2(544, 62));
            AddLayoutElement(playersStrip.gameObject, 62, 544, 62, 544);
            var pHlg = playersStrip.gameObject.AddComponent<HorizontalLayoutGroup>();
            pHlg.spacing = 14;
            pHlg.childControlWidth = true;
            pHlg.childControlHeight = true;
            pHlg.childForceExpandWidth = true;
            pHlg.childForceExpandHeight = true;

            CreateSeatCard(playersStrip, UIRefKeyConst.GomokuRoom.Seat0Prefix, refs);
            CreateSeatCard(playersStrip, UIRefKeyConst.GomokuRoom.Seat1Prefix, refs);

            RectTransform gobanFrame = CreatePanel(boardStage, "GobanFrame", ColGobanGrid, new Vector2(544, 544));
            AddLayoutElement(gobanFrame.gameObject, 544, 544, 544, 544);

            var boardTexGo = new GameObject(UIRefKeyConst.GomokuRoom.BoardTexture, typeof(RectTransform), typeof(RawImage));
            boardTexGo.transform.SetParent(gobanFrame, false);
            StretchFull(boardTexGo.GetComponent<RectTransform>(), 4);
            RawImage boardRawImg = boardTexGo.GetComponent<RawImage>();
            boardRawImg.raycastTarget = false;

            RectTransform cellsLayer = CreateRect(gobanFrame, UIRefKeyConst.GomokuRoom.CellsLayer, Vector2.zero);
            StretchFull(cellsLayer, 4);

            // 3. 构建右侧房间聊天面板：标题头、滚动消息列表、消息模板与输入发送栏
            RectTransform chatPanel = CreatePanel(mainArea, "ChatPanel", ColCard, Vector2.zero);
            chatPanel.anchorMin = new Vector2(1, 0);
            chatPanel.anchorMax = new Vector2(1, 1);
            chatPanel.pivot = new Vector2(1, 0.5f);
            chatPanel.sizeDelta = new Vector2(340, 0);
            chatPanel.anchoredPosition = Vector2.zero;
            AddOutline(chatPanel.gameObject, new Color(1, 1, 1, 0.1f), 1f);

            RectTransform chatHeader = CreatePanel(chatPanel, "Header", ColTopBar, Vector2.zero);
            chatHeader.anchorMin = new Vector2(0, 1);
            chatHeader.anchorMax = new Vector2(1, 1);
            chatHeader.pivot = new Vector2(0.5f, 1);
            chatHeader.sizeDelta = new Vector2(0, 42);
            Text chatHeaderText = CreateText(chatHeader, UIRefKeyConst.GomokuRoom.ChatHeaderText, "房间聊天", 15, ColGoldLight, TextAnchor.MiddleLeft, true, 14);

            ScrollRect chatScroll = CreateVerticalScroll(chatPanel, UIRefKeyConst.GomokuRoom.ChatScroll, new Vector2(10, 62), new Vector2(-10, -48), 6);
            RectTransform chatItem = CreateRect(chatScroll.content, UIRefKeyConst.GomokuRoom.ChatItemTemplate, new Vector2(0, 24));
            var cVlg = chatItem.gameObject.AddComponent<VerticalLayoutGroup>();
            cVlg.padding = new RectOffset(4, 4, 2, 2);
            cVlg.childControlWidth = true;
            cVlg.childControlHeight = true;
            cVlg.childForceExpandWidth = true;
            cVlg.childForceExpandHeight = false;
            Text chatTxt = CreateText(chatItem, UIRefKeyConst.GomokuRoom.ChatItemLineText, "棋手: 你好", 14, ColTextPrimary, TextAnchor.UpperLeft, false);
            chatTxt.supportRichText = true;
            chatTxt.horizontalOverflow = HorizontalWrapMode.Wrap;
            chatTxt.verticalOverflow = VerticalWrapMode.Overflow;
            var chatItemRefs = chatItem.gameObject.AddComponent<UIReferenceCollector>();
            chatItemRefs.SetEntry(UIRefKeyConst.GomokuRoom.ChatItemLineText, chatTxt);
            chatItem.gameObject.SetActive(false);

            Text emptyChat = CreateText(chatPanel, UIRefKeyConst.GomokuRoom.ChatEmptyText, "暂无房间聊天消息", 14, ColTextMuted, TextAnchor.MiddleCenter, false);
            emptyChat.raycastTarget = false;
            StretchFull(emptyChat.rectTransform, 0);

            RectTransform inputRow = CreateRect(chatPanel, "InputRow", Vector2.zero);
            inputRow.anchorMin = new Vector2(0, 0);
            inputRow.anchorMax = new Vector2(1, 0);
            inputRow.pivot = new Vector2(0.5f, 0);
            inputRow.sizeDelta = new Vector2(0, 52);
            var irHlg = inputRow.gameObject.AddComponent<HorizontalLayoutGroup>();
            irHlg.padding = new RectOffset(10, 10, 8, 8);
            irHlg.spacing = 8;
            irHlg.childControlWidth = true;
            irHlg.childControlHeight = true;
            irHlg.childForceExpandWidth = false;

            InputField chatInput = CreateInputField(inputRow, UIRefKeyConst.GomokuRoom.ChatInput, "与对手聊两句...", 36);
            var ciLe = chatInput.gameObject.GetComponent<LayoutElement>() ?? chatInput.gameObject.AddComponent<LayoutElement>();
            ciLe.flexibleWidth = 1;
            Button sendBtn = CreateButton(inputRow, UIRefKeyConst.GomokuRoom.SendChatBtn, "发送", ColGold, ColTextDark, 36, 14, true, out _);
            AddLayoutElement(sendBtn.gameObject, 36, 72, 36, 72);

            // 4. 登记全部控件引用并保存 Prefab
            refs.SetEntry(UIRefKeyConst.GomokuRoom.RoomTitleText, roomTitle);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.TurnBadgeImg, turnBadge.GetComponent<Image>());
            refs.SetEntry(UIRefKeyConst.GomokuRoom.TurnText, turnText);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.StepText, stepText);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.OfferDrawBtn, drawBtn);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.ResignBtn, resignBtn);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.ReturnLobbyBtn, backBtn);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.BoardTexture, boardRawImg);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.CellsLayer, cellsLayer);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.ChatHeaderText, chatHeaderText);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.ChatScroll, chatScroll);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.ChatContent, chatScroll.content);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.ChatItemTemplate, chatItem.gameObject);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.ChatEmptyText, emptyChat);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.ChatInput, chatInput);
            refs.SetEntry(UIRefKeyConst.GomokuRoom.SendChatBtn, sendBtn);

            SavePrefab(root, UIWindowConst.GomokuRoomUI);
        }

        // ==================== 4. DrawOfferModalUI ====================

        /// <summary>构建求和确认弹窗 DrawOfferModalUI Prefab 并登记控件引用</summary>
        private static void BuildDrawOfferModalUI()
        {
            // 1. 创建遮罩底板与居中弹窗容器
            GameObject root = CreateWindowRoot(UIWindowConst.DrawOfferModalUI, out RectTransform cover, out UIReferenceCollector refs);
            AddFullBg(cover, ColBackdrop);

            RectTransform dlg = CreatePanel(cover, "Dialog", ColCard, new Vector2(440, 224));
            AddOutline(dlg.gameObject, UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.40f), 1.5f);
            var vlg = dlg.gameObject.AddComponent<VerticalLayoutGroup>();
            vlg.padding = new RectOffset(28, 28, 26, 26);
            vlg.spacing = 16;
            vlg.childControlWidth = true;
            vlg.childControlHeight = true;
            vlg.childForceExpandWidth = true;
            vlg.childForceExpandHeight = false;

            // 2. 构建标题、提示描述及同意/拒绝操作按钮
            Text title = CreateText(dlg, "TitleText", "对手发起求和", 22, ColGoldLight, TextAnchor.MiddleCenter, true);
            AddLayoutElement(title.gameObject, 32);

            Text desc = CreateText(dlg, UIRefKeyConst.DrawOfferModal.DescText, "对手请求与您协议和棋，是否同意？", 15, ColTextSecondary, TextAnchor.MiddleCenter, false);
            AddLayoutElement(desc.gameObject, 44);

            RectTransform actions = CreateRect(dlg, "Actions", new Vector2(0, 44));
            AddLayoutElement(actions.gameObject, 44);
            var hlg = actions.gameObject.AddComponent<HorizontalLayoutGroup>();
            hlg.spacing = 16;
            hlg.childAlignment = TextAnchor.MiddleCenter;
            hlg.childControlWidth = true;
            hlg.childControlHeight = true;
            hlg.childForceExpandWidth = false;
            hlg.childForceExpandHeight = false;

            Button acceptBtn = CreateButton(actions, UIRefKeyConst.DrawOfferModal.AcceptBtn, "同意和棋", ColGold, ColTextDark, 42, 15, true, out _);
            AddLayoutElement(acceptBtn.gameObject, 42, 140, 42, 140);
            Button rejectBtn = CreateButton(actions, UIRefKeyConst.DrawOfferModal.RejectBtn, "拒绝继续", ColGhostBtn, ColTextPrimary, 42, 15, true, out _);
            AddLayoutElement(rejectBtn.gameObject, 42, 140, 42, 140);

            // 3. 登记语义引用并保存 Prefab
            refs.SetEntry(UIRefKeyConst.DrawOfferModal.DescText, desc);
            refs.SetEntry(UIRefKeyConst.DrawOfferModal.AcceptBtn, acceptBtn);
            refs.SetEntry(UIRefKeyConst.DrawOfferModal.RejectBtn, rejectBtn);

            SavePrefab(root, UIWindowConst.DrawOfferModalUI);
        }

        // ==================== 5. GameOverModalUI ====================

        /// <summary>构建终局结算弹窗 GameOverModalUI Prefab 并登记控件引用</summary>
        private static void BuildGameOverModalUI()
        {
            // 1. 创建遮罩底板、弹窗容器及胜负标题与终局原因文案
            GameObject root = CreateWindowRoot(UIWindowConst.GameOverModalUI, out RectTransform cover, out UIReferenceCollector refs);
            AddFullBg(cover, ColBackdrop);

            RectTransform dlg = CreatePanel(cover, "Dialog", ColCard, new Vector2(680, 380));
            AddOutline(dlg.gameObject, UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.40f), 1.5f);
            var vlg = dlg.gameObject.AddComponent<VerticalLayoutGroup>();
            vlg.padding = new RectOffset(28, 28, 24, 24);
            vlg.spacing = 12;
            vlg.childControlWidth = true;
            vlg.childControlHeight = true;
            vlg.childForceExpandWidth = true;
            vlg.childForceExpandHeight = false;

            Text title = CreateText(dlg, UIRefKeyConst.GameOverModal.TitleText, "对局结束", 26, ColGoldLight, TextAnchor.MiddleCenter, true);
            AddLayoutElement(title.gameObject, 36);

            Text reason = CreateText(dlg, UIRefKeyConst.GameOverModal.ReasonText, "五子连珠获胜", 15, ColTextSecondary, TextAnchor.MiddleCenter, false);
            AddLayoutElement(reason.gameObject, 24);

            // 2. 构建结算表头、表体容器与单行结算数据模板
            RectTransform header = CreatePanel(dlg, "TableHeader", ColTopBar, new Vector2(0, 34));
            AddLayoutElement(header.gameObject, 34);
            var hHlg = header.gameObject.AddComponent<HorizontalLayoutGroup>();
            hHlg.padding = new RectOffset(10, 10, 0, 0);
            hHlg.childControlWidth = true;
            hHlg.childControlHeight = true;
            hHlg.childForceExpandWidth = true;
            CreateText(header, "H1", "棋手", 14, ColTextMuted, TextAnchor.MiddleCenter, true);
            CreateText(header, "H2", "执子", 14, ColTextMuted, TextAnchor.MiddleCenter, true);
            CreateText(header, "H3", "积分变动", 14, ColTextMuted, TextAnchor.MiddleCenter, true);
            CreateText(header, "H4", "当前积分", 14, ColTextMuted, TextAnchor.MiddleCenter, true);
            CreateText(header, "H5", "当前豆子", 14, ColTextMuted, TextAnchor.MiddleCenter, true);

            RectTransform tbody = CreateRect(dlg, UIRefKeyConst.GameOverModal.TableBody, new Vector2(0, 130));
            AddLayoutElement(tbody.gameObject, 130);
            var tbVlg = tbody.gameObject.AddComponent<VerticalLayoutGroup>();
            tbVlg.spacing = 8;
            tbVlg.childControlWidth = true;
            tbVlg.childControlHeight = true;
            tbVlg.childForceExpandWidth = true;
            tbVlg.childForceExpandHeight = false;

            RectTransform rowTpl = CreatePanel(tbody, UIRefKeyConst.GameOverModal.RowTemplate, ColChip, new Vector2(0, 44));
            AddLayoutElement(rowTpl.gameObject, 44);
            var rHlg = rowTpl.gameObject.AddComponent<HorizontalLayoutGroup>();
            rHlg.padding = new RectOffset(10, 10, 0, 0);
            rHlg.childControlWidth = true;
            rHlg.childControlHeight = true;
            rHlg.childForceExpandWidth = true;
            var rowRefs = rowTpl.gameObject.AddComponent<UIReferenceCollector>();
            rowRefs.SetEntry(UIRefKeyConst.GameOverModal.RowNameText, CreateText(rowTpl, UIRefKeyConst.GameOverModal.RowNameText, "棋手", 15, ColTextPrimary, TextAnchor.MiddleCenter, true));
            rowRefs.SetEntry(UIRefKeyConst.GameOverModal.RowColorText, CreateText(rowTpl, UIRefKeyConst.GameOverModal.RowColorText, "黑棋", 15, ColTextSecondary, TextAnchor.MiddleCenter, false));
            rowRefs.SetEntry(UIRefKeyConst.GameOverModal.RowScoreDeltaText, CreateText(rowTpl, UIRefKeyConst.GameOverModal.RowScoreDeltaText, "+10", 15, ColJade, TextAnchor.MiddleCenter, true));
            rowRefs.SetEntry(UIRefKeyConst.GameOverModal.RowNewScoreText, CreateText(rowTpl, UIRefKeyConst.GameOverModal.RowNewScoreText, "1010", 15, ColTextPrimary, TextAnchor.MiddleCenter, false));
            rowRefs.SetEntry(UIRefKeyConst.GameOverModal.RowNewBeansText, CreateText(rowTpl, UIRefKeyConst.GameOverModal.RowNewBeansText, "950", 15, ColGoldLight, TextAnchor.MiddleCenter, false));
            rowTpl.gameObject.SetActive(false);

            // 3. 构建底部返回大厅按钮、登记引用并保存 Prefab
            RectTransform actions = CreateRect(dlg, "Actions", new Vector2(0, 46));
            AddLayoutElement(actions.gameObject, 46);
            var aHlg = actions.gameObject.AddComponent<HorizontalLayoutGroup>();
            aHlg.childAlignment = TextAnchor.MiddleCenter;
            aHlg.childControlWidth = true;
            aHlg.childControlHeight = true;
            aHlg.childForceExpandWidth = false;
            aHlg.childForceExpandHeight = false;
            Button retBtn = CreateButton(actions, UIRefKeyConst.GameOverModal.ReturnLobbyBtn, "返回大厅", ColGold, ColTextDark, 44, 16, true, out _);
            AddLayoutElement(retBtn.gameObject, 44, 180, 44, 180);

            refs.SetEntry(UIRefKeyConst.GameOverModal.TitleText, title);
            refs.SetEntry(UIRefKeyConst.GameOverModal.ReasonText, reason);
            refs.SetEntry(UIRefKeyConst.GameOverModal.TableBody, tbody);
            refs.SetEntry(UIRefKeyConst.GameOverModal.RowTemplate, rowTpl.gameObject);
            refs.SetEntry(UIRefKeyConst.GameOverModal.ReturnLobbyBtn, retBtn);

            SavePrefab(root, UIWindowConst.GameOverModalUI);
        }

        // ==================== 6. ShopModalUI ====================

        /// <summary>构建商城弹窗 ShopModalUI Prefab 并登记商品卡片模板引用</summary>
        private static void BuildShopModalUI()
        {
            // 1. 创建点击可关闭的背景遮罩、弹窗容器与顶部标题栏
            GameObject root = CreateWindowRoot(UIWindowConst.ShopModalUI, out RectTransform cover, out UIReferenceCollector refs);
            Button backdropBtn = CreateBackdropButton(cover);

            RectTransform dlg = CreatePanel(cover, "Dialog", ColCard, new Vector2(820, 480));
            AddOutline(dlg.gameObject, UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.35f), 1.5f);

            CreateModalHeader(dlg, $"棋亭商城 · 逻辑日 {TimeConst.InvalidTimePlaceholder}", out Text titleText, out Button closeBtn);

            // 2. 构建双列商品网格与可复用的商品卡片模板
            RectTransform grid = CreateRect(dlg, UIRefKeyConst.ShopModal.ShopGrid, Vector2.zero);
            grid.anchorMin = new Vector2(0, 0);
            grid.anchorMax = new Vector2(1, 1);
            grid.offsetMin = new Vector2(24, 24);
            grid.offsetMax = new Vector2(-24, -72);
            var glg = grid.gameObject.AddComponent<GridLayoutGroup>();
            glg.cellSize = new Vector2(372, 170);
            glg.spacing = new Vector2(20, 20);
            glg.constraint = GridLayoutGroup.Constraint.FixedColumnCount;
            glg.constraintCount = 2;

            RectTransform card = CreatePanel(grid, UIRefKeyConst.ShopModal.CardTemplate, ColCardSoft, new Vector2(372, 170));
            AddOutline(card.gameObject, new Color(1, 1, 1, 0.1f), 1f);
            var cVlg = card.gameObject.AddComponent<VerticalLayoutGroup>();
            cVlg.padding = new RectOffset(20, 20, 14, 14);
            cVlg.spacing = 8;
            cVlg.childControlWidth = true;
            cVlg.childControlHeight = true;
            cVlg.childForceExpandWidth = true;
            cVlg.childForceExpandHeight = false;

            Text nameTxt = CreateText(card, UIRefKeyConst.ShopModal.CardNameText, "每日赠礼", 18, ColTextPrimary, TextAnchor.MiddleLeft, true);
            AddLayoutElement(nameTxt.gameObject, 26);
            Text beansTxt = CreateText(card, UIRefKeyConst.ShopModal.CardBeansText, "+200 欢乐豆", 22, ColGoldLight, TextAnchor.MiddleLeft, true);
            AddLayoutElement(beansTxt.gameObject, 30);

            RectTransform metaRow = CreateRect(card, "MetaRow", new Vector2(0, 22));
            AddLayoutElement(metaRow.gameObject, 22);
            var mHlg = metaRow.gameObject.AddComponent<HorizontalLayoutGroup>();
            mHlg.childControlWidth = true;
            mHlg.childControlHeight = true;
            mHlg.childForceExpandWidth = true;
            Text priceTxt = CreateText(metaRow, UIRefKeyConst.ShopModal.CardPriceText, "免费", 13, ColTextSecondary, TextAnchor.MiddleLeft, false);
            Text limitTxt = CreateText(metaRow, UIRefKeyConst.ShopModal.CardLimitText, "今日 0/1", 13, ColTextMuted, TextAnchor.MiddleRight, false);

            Button buyBtn = CreateButton(card, UIRefKeyConst.ShopModal.CardBuyBtn, "免费领取", ColGold, ColTextDark, 38, 15, true, out Text buyBtnText);
            AddLayoutElement(buyBtn.gameObject, 38);

            // 3. 绑定商品卡片与弹窗级控件引用并保存 Prefab
            var cardRefs = card.gameObject.AddComponent<UIReferenceCollector>();
            cardRefs.SetEntry(UIRefKeyConst.ShopModal.CardNameText, nameTxt);
            cardRefs.SetEntry(UIRefKeyConst.ShopModal.CardBeansText, beansTxt);
            cardRefs.SetEntry(UIRefKeyConst.ShopModal.CardPriceText, priceTxt);
            cardRefs.SetEntry(UIRefKeyConst.ShopModal.CardLimitText, limitTxt);
            cardRefs.SetEntry(UIRefKeyConst.ShopModal.CardBuyBtn, buyBtn);
            cardRefs.SetEntry(UIRefKeyConst.ShopModal.CardBuyBtnText, buyBtnText);
            card.gameObject.SetActive(false);

            refs.SetEntry(UIRefKeyConst.ShopModal.BackdropBtn, backdropBtn);
            refs.SetEntry(UIRefKeyConst.ShopModal.TitleText, titleText);
            refs.SetEntry(UIRefKeyConst.ShopModal.CloseBtn, closeBtn);
            refs.SetEntry(UIRefKeyConst.ShopModal.ShopGrid, grid);
            refs.SetEntry(UIRefKeyConst.ShopModal.CardTemplate, card.gameObject);

            SavePrefab(root, UIWindowConst.ShopModalUI);
        }

        // ==================== 7. RankModalUI ====================

        /// <summary>构建双维度排行榜弹窗 RankModalUI Prefab 并登记控件引用</summary>
        private static void BuildRankModalUI()
        {
            // 1. 创建遮罩底板、弹窗容器、标题栏与动态榜单页签模板
            GameObject root = CreateWindowRoot(UIWindowConst.RankModalUI, out RectTransform cover, out UIReferenceCollector refs);
            Button backdropBtn = CreateBackdropButton(cover);

            RectTransform dlg = CreatePanel(cover, "Dialog", ColCard, new Vector2(780, 560));
            AddOutline(dlg.gameObject, UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.35f), 1.5f);

            RectTransform header = CreateModalHeader(dlg, "全服排行榜", out _, out Button closeBtn);
            RectTransform tabBar = CreateRect(header, UIRefKeyConst.RankModal.TabBar, new Vector2(300, 36));
            tabBar.anchorMin = new Vector2(0.5f, 0.5f);
            tabBar.anchorMax = new Vector2(0.5f, 0.5f);
            tabBar.anchoredPosition = Vector2.zero;
            var tHlg = tabBar.gameObject.AddComponent<HorizontalLayoutGroup>();
            tHlg.spacing = 10;
            tHlg.childAlignment = TextAnchor.MiddleCenter;
            tHlg.childControlWidth = true;
            tHlg.childControlHeight = true;
            tHlg.childForceExpandWidth = true;

            Button tabTpl = CreateButton(tabBar, UIRefKeyConst.RankModal.TabTemplate, "积分榜", ColGhostBtn, ColTextPrimary, 34, 14, true, out Text tabTplText);
            var tabRefs = tabTpl.gameObject.AddComponent<UIReferenceCollector>();
            tabRefs.SetEntry(UIRefKeyConst.RankModal.TabBtn, tabTpl);
            tabRefs.SetEntry(UIRefKeyConst.RankModal.TabBg, tabTpl.GetComponent<Image>());
            tabRefs.SetEntry(UIRefKeyConst.RankModal.TabText, tabTplText);
            tabTpl.gameObject.SetActive(false);

            // 2. 构建个人排名条、榜单表头、滚动列表行模板与空状态提示
            RectTransform selfBar = CreatePanel(dlg, "SelfBar", ColInputBg, Vector2.zero);
            selfBar.anchorMin = new Vector2(0, 1);
            selfBar.anchorMax = new Vector2(1, 1);
            selfBar.pivot = new Vector2(0.5f, 1);
            selfBar.offsetMin = new Vector2(24, -108);
            selfBar.offsetMax = new Vector2(-24, -70);
            Text selfTxt = CreateText(selfBar, UIRefKeyConst.RankModal.SelfText, "我的排名：暂未上榜 · 当前数值：0", 14, ColTextSecondary, TextAnchor.MiddleLeft, false, 14);
            selfTxt.supportRichText = true;

            RectTransform th = CreatePanel(dlg, "TableHeader", ColTopBar, Vector2.zero);
            th.anchorMin = new Vector2(0, 1);
            th.anchorMax = new Vector2(1, 1);
            th.pivot = new Vector2(0.5f, 1);
            th.offsetMin = new Vector2(24, -150);
            th.offsetMax = new Vector2(-24, -116);
            var thHlg = th.gameObject.AddComponent<HorizontalLayoutGroup>();
            thHlg.padding = new RectOffset(16, 16, 0, 0);
            thHlg.childControlWidth = true;
            thHlg.childControlHeight = true;
            thHlg.childForceExpandWidth = true;
            CreateText(th, "RankCol", "名次", 14, ColTextMuted, TextAnchor.MiddleLeft, true);
            CreateText(th, "NameCol", "棋手", 14, ColTextMuted, TextAnchor.MiddleLeft, true);
            Text valueColText = CreateText(th, UIRefKeyConst.RankModal.ValueColText, "竞技积分", 14, ColTextMuted, TextAnchor.MiddleRight, true);

            ScrollRect rankScroll = CreateVerticalScroll(dlg, "RankScroll", new Vector2(24, 20), new Vector2(-24, -156), 6);
            RectTransform rowTpl = CreatePanel(rankScroll.content, UIRefKeyConst.RankModal.RowTemplate, ColChip, new Vector2(0, 38));
            AddLayoutElement(rowTpl.gameObject, 38);
            var rHlg = rowTpl.gameObject.AddComponent<HorizontalLayoutGroup>();
            rHlg.padding = new RectOffset(16, 16, 0, 0);
            rHlg.childControlWidth = true;
            rHlg.childControlHeight = true;
            rHlg.childForceExpandWidth = true;
            var rowRefs = rowTpl.gameObject.AddComponent<UIReferenceCollector>();
            rowRefs.SetEntry(UIRefKeyConst.RankModal.RowRankText, CreateText(rowTpl, UIRefKeyConst.RankModal.RowRankText, "#1", 15, ColGoldLight, TextAnchor.MiddleLeft, true));
            rowRefs.SetEntry(UIRefKeyConst.RankModal.RowNameText, CreateText(rowTpl, UIRefKeyConst.RankModal.RowNameText, "棋手", 15, ColTextPrimary, TextAnchor.MiddleLeft, false));
            rowRefs.SetEntry(UIRefKeyConst.RankModal.RowScoreText, CreateText(rowTpl, UIRefKeyConst.RankModal.RowScoreText, "1000", 15, ColJade, TextAnchor.MiddleRight, true));
            rowTpl.gameObject.SetActive(false);

            Text emptyTxt = CreateText(dlg, UIRefKeyConst.RankModal.EmptyText, "暂无榜单数据", 15, ColTextMuted, TextAnchor.MiddleCenter, false);
            emptyTxt.raycastTarget = false;
            emptyTxt.rectTransform.anchorMin = new Vector2(0, 0);
            emptyTxt.rectTransform.anchorMax = new Vector2(1, 1);
            emptyTxt.rectTransform.offsetMin = new Vector2(24, 20);
            emptyTxt.rectTransform.offsetMax = new Vector2(-24, -156);

            // 3. 登记语义引用并保存 Prefab
            refs.SetEntry(UIRefKeyConst.RankModal.BackdropBtn, backdropBtn);
            refs.SetEntry(UIRefKeyConst.RankModal.CloseBtn, closeBtn);
            refs.SetEntry(UIRefKeyConst.RankModal.TabBar, tabBar);
            refs.SetEntry(UIRefKeyConst.RankModal.TabTemplate, tabTpl.gameObject);
            refs.SetEntry(UIRefKeyConst.RankModal.SelfText, selfTxt);
            refs.SetEntry(UIRefKeyConst.RankModal.ValueColText, valueColText);
            refs.SetEntry(UIRefKeyConst.RankModal.RankContent, rankScroll.content);
            refs.SetEntry(UIRefKeyConst.RankModal.RowTemplate, rowTpl.gameObject);
            refs.SetEntry(UIRefKeyConst.RankModal.EmptyText, emptyTxt);

            SavePrefab(root, UIWindowConst.RankModalUI);
        }

        // ==================== 8. ReplayModalUI ====================

        /// <summary>构建五子棋棋谱回放弹窗 ReplayModalUI Prefab 并登记控件引用</summary>
        private static void BuildReplayModalUI()
        {
            // 1. 创建遮罩底板、弹窗容器、标题栏与左右分栏主体
            GameObject root = CreateWindowRoot(UIWindowConst.ReplayModalUI, out RectTransform cover, out UIReferenceCollector refs);
            Button backdropBtn = CreateBackdropButton(cover);

            RectTransform dlg = CreatePanel(cover, "Dialog", ColCard, new Vector2(1040, 610));
            AddOutline(dlg.gameObject, UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.35f), 1.5f);

            CreateModalHeader(dlg, "五子棋棋谱回放", out Text titleText, out Button closeBtn);

            RectTransform body = CreateRect(dlg, "Body", Vector2.zero);
            body.anchorMin = new Vector2(0, 0);
            body.anchorMax = new Vector2(1, 1);
            body.offsetMin = new Vector2(20, 20);
            body.offsetMax = new Vector2(-20, -68);

            // 2. 构建左侧棋谱滚动列表、列表项模板与空状态文案
            RectTransform leftPane = CreatePanel(body, "LeftPane", ColInputBg, Vector2.zero);
            leftPane.anchorMin = new Vector2(0, 0);
            leftPane.anchorMax = new Vector2(0, 1);
            leftPane.pivot = new Vector2(0, 0.5f);
            leftPane.sizeDelta = new Vector2(360, 0);

            ScrollRect listScroll = CreateVerticalScroll(leftPane, "ListScroll", new Vector2(8, 8), new Vector2(-8, -8), 8);
            RectTransform itemTpl = CreatePanel(listScroll.content, UIRefKeyConst.ReplayModal.ListTemplate, ColCardSoft, new Vector2(0, 64));
            AddLayoutElement(itemTpl.gameObject, 64);
            var itemBtn = itemTpl.gameObject.AddComponent<Button>();
            itemBtn.targetGraphic = itemTpl.GetComponent<Image>();
            var iVlg = itemTpl.gameObject.AddComponent<VerticalLayoutGroup>();
            iVlg.padding = new RectOffset(12, 12, 8, 8);
            iVlg.spacing = 4;
            iVlg.childControlWidth = true;
            iVlg.childControlHeight = true;
            iVlg.childForceExpandWidth = true;
            iVlg.childForceExpandHeight = false;
            Text iTitle = CreateText(itemTpl, UIRefKeyConst.ReplayModal.ListItemTitleText, "棋谱 #1", 14, ColTextPrimary, TextAnchor.MiddleLeft, true);
            AddLayoutElement(iTitle.gameObject, 24);
            Text iMeta = CreateText(itemTpl, UIRefKeyConst.ReplayModal.ListItemMetaText, "0 手", 12, ColTextMuted, TextAnchor.MiddleLeft, false);
            AddLayoutElement(iMeta.gameObject, 20);
            var itemRefs = itemTpl.gameObject.AddComponent<UIReferenceCollector>();
            itemRefs.SetEntry(UIRefKeyConst.ReplayModal.ListItemBg, itemTpl.GetComponent<Image>());
            itemRefs.SetEntry(UIRefKeyConst.ReplayModal.ListItemBtn, itemBtn);
            itemRefs.SetEntry(UIRefKeyConst.ReplayModal.ListItemTitleText, iTitle);
            itemRefs.SetEntry(UIRefKeyConst.ReplayModal.ListItemMetaText, iMeta);
            itemTpl.gameObject.SetActive(false);

            Text listEmpty = CreateText(leftPane, UIRefKeyConst.ReplayModal.ListEmptyText, "暂无终局棋谱", 14, ColTextMuted, TextAnchor.MiddleCenter, false);
            listEmpty.raycastTarget = false;
            StretchFull(listEmpty.rectTransform, 12);

            // 3. 构建右侧复盘棋盘视图、步数状态栏与播放控制按钮组
            RectTransform rightPane = CreatePanel(body, "RightPane", ColInputBg, Vector2.zero);
            rightPane.anchorMin = new Vector2(0, 0);
            rightPane.anchorMax = new Vector2(1, 1);
            rightPane.offsetMin = new Vector2(376, 0);
            rightPane.offsetMax = Vector2.zero;

            Text placeholder = CreateText(rightPane, UIRefKeyConst.ReplayModal.PlaceholderText, "点击左侧棋谱即可开始复盘", 16, ColTextMuted, TextAnchor.MiddleCenter, false);
            placeholder.raycastTarget = false;
            StretchFull(placeholder.rectTransform, 0);

            RectTransform viewerRoot = CreateRect(rightPane, UIRefKeyConst.ReplayModal.ViewerRoot, Vector2.zero);
            StretchFull(viewerRoot, 14);
            var vVlg = viewerRoot.gameObject.AddComponent<VerticalLayoutGroup>();
            vVlg.spacing = 10;
            vVlg.childAlignment = TextAnchor.MiddleCenter;
            vVlg.childControlWidth = true;
            vVlg.childControlHeight = true;
            vVlg.childForceExpandWidth = false;
            vVlg.childForceExpandHeight = false;

            RectTransform gobanFrame = CreatePanel(viewerRoot, "GobanFrame", ColGobanGrid, new Vector2(400, 400));
            AddLayoutElement(gobanFrame.gameObject, 400, 400, 400, 400);
            var btGo = new GameObject(UIRefKeyConst.ReplayModal.BoardTexture, typeof(RectTransform), typeof(RawImage));
            btGo.transform.SetParent(gobanFrame, false);
            StretchFull(btGo.GetComponent<RectTransform>(), 4);
            RawImage boardRawImg = btGo.GetComponent<RawImage>();
            RectTransform stonesLayer = CreateRect(gobanFrame, UIRefKeyConst.ReplayModal.StonesLayer, Vector2.zero);
            StretchFull(stonesLayer, 4);

            Text statusTxt = CreateText(viewerRoot, UIRefKeyConst.ReplayModal.StatusText, "开局初始棋盘", 15, ColGoldLight, TextAnchor.MiddleCenter, true);
            statusTxt.horizontalOverflow = HorizontalWrapMode.Overflow;
            AddLayoutElement(statusTxt.gameObject, 26, 560, 26, 560);

            RectTransform controls = CreateRect(viewerRoot, "Controls", new Vector2(560, 42));
            AddLayoutElement(controls.gameObject, 42, 560, 42, 560);
            var cHlg = controls.gameObject.AddComponent<HorizontalLayoutGroup>();
            cHlg.spacing = 10;
            cHlg.childAlignment = TextAnchor.MiddleCenter;
            cHlg.childControlWidth = true;
            cHlg.childControlHeight = true;
            cHlg.childForceExpandWidth = false;
            cHlg.childForceExpandHeight = false;

            Button startBtn = CreateButton(controls, UIRefKeyConst.ReplayModal.StartBtn, "起点", ColGhostBtn, ColTextPrimary, 38, 14, true, out _);
            AddLayoutElement(startBtn.gameObject, 38, 86, 38, 86);
            Button prevBtn = CreateButton(controls, UIRefKeyConst.ReplayModal.PrevBtn, "上一步", ColGhostBtn, ColTextPrimary, 38, 14, true, out _);
            AddLayoutElement(prevBtn.gameObject, 38, 96, 38, 96);
            Button playBtn = CreateButton(controls, UIRefKeyConst.ReplayModal.PlayBtn, "自动播放", ColGold, ColTextDark, 38, 14, true, out Text playBtnText);
            AddLayoutElement(playBtn.gameObject, 38, 118, 38, 118);
            Button nextBtn = CreateButton(controls, UIRefKeyConst.ReplayModal.NextBtn, "下一步", ColGhostBtn, ColTextPrimary, 38, 14, true, out _);
            AddLayoutElement(nextBtn.gameObject, 38, 96, 38, 96);
            Button endBtn = CreateButton(controls, UIRefKeyConst.ReplayModal.EndBtn, "终局", ColGhostBtn, ColTextPrimary, 38, 14, true, out _);
            AddLayoutElement(endBtn.gameObject, 38, 86, 38, 86);

            viewerRoot.gameObject.SetActive(false);

            // 4. 登记语义引用并保存 Prefab
            refs.SetEntry(UIRefKeyConst.ReplayModal.BackdropBtn, backdropBtn);
            refs.SetEntry(UIRefKeyConst.ReplayModal.TitleText, titleText);
            refs.SetEntry(UIRefKeyConst.ReplayModal.CloseBtn, closeBtn);
            refs.SetEntry(UIRefKeyConst.ReplayModal.ListContent, listScroll.content);
            refs.SetEntry(UIRefKeyConst.ReplayModal.ListTemplate, itemTpl.gameObject);
            refs.SetEntry(UIRefKeyConst.ReplayModal.ListEmptyText, listEmpty);
            refs.SetEntry(UIRefKeyConst.ReplayModal.PlaceholderText, placeholder);
            refs.SetEntry(UIRefKeyConst.ReplayModal.ViewerRoot, viewerRoot.gameObject);
            refs.SetEntry(UIRefKeyConst.ReplayModal.BoardTexture, boardRawImg);
            refs.SetEntry(UIRefKeyConst.ReplayModal.StonesLayer, stonesLayer);
            refs.SetEntry(UIRefKeyConst.ReplayModal.StatusText, statusTxt);
            refs.SetEntry(UIRefKeyConst.ReplayModal.StartBtn, startBtn);
            refs.SetEntry(UIRefKeyConst.ReplayModal.PrevBtn, prevBtn);
            refs.SetEntry(UIRefKeyConst.ReplayModal.PlayBtn, playBtn);
            refs.SetEntry(UIRefKeyConst.ReplayModal.PlayBtnText, playBtnText);
            refs.SetEntry(UIRefKeyConst.ReplayModal.NextBtn, nextBtn);
            refs.SetEntry(UIRefKeyConst.ReplayModal.EndBtn, endBtn);

            SavePrefab(root, UIWindowConst.ReplayModalUI);
        }

        // ==================== 9. ToastUI ====================

        /// <summary>构建不阻挡交互的顶部提示条 ToastUI Prefab</summary>
        private static void BuildToastUI()
        {
            // 1. 创建窗口根节点并移除 GraphicRaycaster 以避免拦截底层点击
            GameObject root = CreateWindowRoot(UIWindowConst.ToastUI, out RectTransform cover, out UIReferenceCollector refs);
            var raycaster = root.GetComponent<GraphicRaycaster>();
            if (raycaster != null) Object.DestroyImmediate(raycaster);

            // 2. 构建顶部卡片、左侧色条与居中提示文本
            RectTransform card = CreatePanel(cover, "ToastCard", ColCard, new Vector2(560, 46));
            AddOutline(card.gameObject, new Color(1f, 1f, 1f, 0.14f), 1f);
            card.anchorMin = new Vector2(0.5f, 1);
            card.anchorMax = new Vector2(0.5f, 1);
            card.pivot = new Vector2(0.5f, 1);
            card.anchoredPosition = new Vector2(0, GameConst.ToastInitialOffsetY);
            Image cardImg = card.GetComponent<Image>();
            cardImg.raycastTarget = false;

            RectTransform accent = CreatePanel(card, "Accent", ColGold, new Vector2(6, 46), false);
            accent.anchorMin = new Vector2(0, 0);
            accent.anchorMax = new Vector2(0, 1);
            accent.pivot = new Vector2(0, 0.5f);
            accent.sizeDelta = new Vector2(6, 0);
            accent.anchoredPosition = Vector2.zero;
            Image accentImg = accent.GetComponent<Image>();
            accentImg.raycastTarget = false;

            Text msg = CreateText(card, UIRefKeyConst.Toast.MessageText, "提示消息", 15, ColTextPrimary, TextAnchor.MiddleCenter, true, 16);
            msg.raycastTarget = false;

            // 3. 登记语义引用并保存 Prefab
            refs.SetEntry(UIRefKeyConst.Toast.CardBg, cardImg);
            refs.SetEntry(UIRefKeyConst.Toast.AccentImg, accentImg);
            refs.SetEntry(UIRefKeyConst.Toast.MessageText, msg);

            SavePrefab(root, UIWindowConst.ToastUI);
        }

        // ==================== 10. WaitingUI ====================

        /// <summary>构建全局防穿透等待遮罩 WaitingUI Prefab</summary>
        private static void BuildWaitingUI()
        {
            // 1. 创建全屏半透明遮罩与居中提示面板
            GameObject root = CreateWindowRoot(UIWindowConst.WaitingUI, out RectTransform cover, out UIReferenceCollector refs);
            AddFullBg(cover, new Color(0f, 0f, 0f, 0.55f));

            RectTransform panel = CreatePanel(cover, "Panel", ColCard, new Vector2(360, 96));
            AddOutline(panel.gameObject, UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.45f), 1.5f);
            Text tip = CreateText(panel, UIRefKeyConst.Waiting.TipText, "正在连接...", 16, ColGoldLight, TextAnchor.MiddleCenter, true);

            // 2. 登记提示文本引用并保存 Prefab
            refs.SetEntry(UIRefKeyConst.Waiting.TipText, tip);

            SavePrefab(root, UIWindowConst.WaitingUI);
        }

        // ==================== 基础辅助方法 ====================

        /// <summary>创建带独立 Canvas、CanvasScaler、UIReferenceCollector 与铺满 Cover 的窗口根节点</summary>
        private static GameObject CreateWindowRoot(string name, out RectTransform cover, out UIReferenceCollector refs)
        {
            // 1. 创建窗口根对象并配置 ScreenSpaceOverlay Canvas 与等比缩放器
            var root = new GameObject(
                name,
                typeof(RectTransform),
                typeof(Canvas),
                typeof(CanvasScaler),
                typeof(GraphicRaycaster),
                typeof(UIReferenceCollector));
            var canvas = root.GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvas.overrideSorting = true;

            var scaler = root.GetComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(UIThemeConst.ReferenceWidth, UIThemeConst.ReferenceHeight);
            scaler.screenMatchMode = CanvasScaler.ScreenMatchMode.MatchWidthOrHeight;
            scaler.matchWidthOrHeight = UIThemeConst.CanvasMatchWidthOrHeight;

            // 2. 提取引用收集器并创建铺满屏幕的 Cover 子容器
            refs = root.GetComponent<UIReferenceCollector>();
            cover = CreateRect(root.transform, "Cover", Vector2.zero);
            StretchFull(cover, 0);
            return root;
        }

        /// <summary>将临时构建的窗口根对象保存为 Resources Prefab 并销毁场景临时节点</summary>
        private static void SavePrefab(GameObject root, string prefabName)
        {
            // 1. 保存 Prefab 资产并立即销毁编辑期临时 GameObject
            string path = $"{ResourcesDir}/{prefabName}.prefab";
            PrefabUtility.SaveAsPrefabAsset(root, path);
            Object.DestroyImmediate(root);
        }

        /// <summary>在页面顶部创建左右分区与弹性留白的通用导航栏</summary>
        private static RectTransform CreateTopBar(RectTransform cover, out RectTransform left, out RectTransform right)
        {
            // 1. 创建顶部贴边导航栏容器并配置横向布局
            RectTransform bar = CreatePanel(cover, "TopBar", ColTopBar, Vector2.zero, false);
            bar.anchorMin = new Vector2(0, 1);
            bar.anchorMax = new Vector2(1, 1);
            bar.pivot = new Vector2(0.5f, 1);
            bar.sizeDelta = new Vector2(0, 62);
            bar.anchoredPosition = Vector2.zero;
            var barHlg = bar.gameObject.AddComponent<HorizontalLayoutGroup>();
            barHlg.padding = new RectOffset(24, 24, 0, 0);
            barHlg.spacing = 12;
            barHlg.childAlignment = TextAnchor.MiddleLeft;
            barHlg.childControlWidth = true;
            barHlg.childControlHeight = true;
            barHlg.childForceExpandWidth = false;
            barHlg.childForceExpandHeight = false;

            // 2. 创建左侧区域、弹性占位节点与右侧操作区
            left = CreateRect(bar, "Left", new Vector2(420, 62));
            AddLayoutElement(left.gameObject, 62, -1, 62, -1);
            var lHlg = left.gameObject.AddComponent<HorizontalLayoutGroup>();
            lHlg.spacing = 10;
            lHlg.childAlignment = TextAnchor.MiddleLeft;
            lHlg.childControlWidth = true;
            lHlg.childControlHeight = true;
            lHlg.childForceExpandWidth = false;
            lHlg.childForceExpandHeight = false;

            RectTransform flexSpacer = CreateRect(bar, "FlexSpacer", Vector2.zero);
            var spacerLe = AddLayoutElement(flexSpacer.gameObject, 1, -1, 1, 12);
            spacerLe.flexibleWidth = 1f;

            right = CreateRect(bar, "Right", new Vector2(560, 62));
            AddLayoutElement(right.gameObject, 62, -1, 62, -1);
            var rHlg = right.gameObject.AddComponent<HorizontalLayoutGroup>();
            rHlg.spacing = 8;
            rHlg.childAlignment = TextAnchor.MiddleRight;
            rHlg.childControlWidth = true;
            rHlg.childControlHeight = true;
            rHlg.childForceExpandWidth = false;
            rHlg.childForceExpandHeight = false;

            return bar;
        }

        /// <summary>创建带标题文案与右上角关闭按钮的弹窗顶部标题栏</summary>
        private static RectTransform CreateModalHeader(RectTransform dlg, string title, out Text titleTxt, out Button closeBtn)
        {
            // 1. 创建贴顶标题栏面板与左侧标题文本
            RectTransform header = CreatePanel(dlg, "Header", ColTopBar, Vector2.zero, false);
            header.anchorMin = new Vector2(0, 1);
            header.anchorMax = new Vector2(1, 1);
            header.pivot = new Vector2(0.5f, 1);
            header.sizeDelta = new Vector2(0, 56);
            header.anchoredPosition = Vector2.zero;

            titleTxt = CreateText(header, "TitleText", title, 19, ColGoldLight, TextAnchor.MiddleLeft, true, 22);
            titleTxt.rectTransform.offsetMax = new Vector2(-120, 0);

            // 2. 创建右侧对齐的关闭按钮并返回标题栏容器
            closeBtn = CreateButton(header, "CloseBtn", "关闭", ColGhostBtn, ColTextPrimary, 34, 14, true, out _);
            var cRt = closeBtn.GetComponent<RectTransform>();
            cRt.anchorMin = new Vector2(1, 0.5f);
            cRt.anchorMax = new Vector2(1, 0.5f);
            cRt.pivot = new Vector2(1, 0.5f);
            cRt.sizeDelta = new Vector2(76, 34);
            cRt.anchoredPosition = new Vector2(-18, 0);

            return header;
        }

        /// <summary>创建铺满窗口的全屏暗色遮罩按钮（用于点击弹窗外关闭）</summary>
        private static Button CreateBackdropButton(RectTransform cover)
        {
            // 1. 创建铺满父容器的遮罩图像与无过渡效果的按钮组件
            var go = new GameObject("BackdropBtn", typeof(RectTransform), typeof(Image), typeof(Button));
            go.transform.SetParent(cover, false);
            StretchFull(go.GetComponent<RectTransform>(), 0);
            go.GetComponent<Image>().color = ColBackdrop;
            var btn = go.GetComponent<Button>();
            btn.transition = Selectable.Transition.None;
            return btn;
        }

        /// <summary>创建大厅顶栏键值对属性胶囊并返回数值 Text 引用</summary>
        private static Text CreateStatChip(RectTransform parent, string name, string label, string value, Color valueColor, float minWidth)
        {
            // 1. 创建胶囊底板并配置横向内边距与自适应宽度
            RectTransform chip = CreatePanel(parent, name, ColChip, new Vector2(minWidth, 34));
            AddLayoutElement(chip.gameObject, 34, -1, 34, minWidth);
            var hlg = chip.gameObject.AddComponent<HorizontalLayoutGroup>();
            hlg.padding = new RectOffset(12, 12, 0, 0);
            hlg.spacing = 6;
            hlg.childAlignment = TextAnchor.MiddleCenter;
            hlg.childControlWidth = true;
            hlg.childControlHeight = true;
            hlg.childForceExpandWidth = false;
            hlg.childForceExpandHeight = false;

            // 2. 创建标签与高亮数值文本并返回数值控件
            Text l = CreateText(chip, "LabelText", label, 12, ColTextMuted, TextAnchor.MiddleLeft, false);
            l.horizontalOverflow = HorizontalWrapMode.Overflow;
            Text v = CreateText(chip, "ValueText", value, 13, valueColor, TextAnchor.MiddleLeft, true);
            v.horizontalOverflow = HorizontalWrapMode.Overflow;
            return v;
        }

        /// <summary>创建大厅底部功能入口卡片按钮并输出标题与副标题文本</summary>
        private static Button CreateFeatureCard(RectTransform parent, string name, string icon, string title, string sub, out Text titleText, out Text subText)
        {
            // 1. 创建带描边与可点击按钮的卡片容器并挂载纵向布局
            RectTransform card = CreatePanel(parent, name, ColCard, Vector2.zero);
            AddOutline(card.gameObject, new Color(1, 1, 1, 0.10f), 1f);
            var btn = card.gameObject.AddComponent<Button>();
            btn.targetGraphic = card.GetComponent<Image>();

            var vlg = card.gameObject.AddComponent<VerticalLayoutGroup>();
            vlg.padding = new RectOffset(24, 24, 22, 22);
            vlg.spacing = 10;
            vlg.childControlWidth = true;
            vlg.childControlHeight = true;
            vlg.childForceExpandWidth = true;
            vlg.childForceExpandHeight = false;

            // 2. 依次填充图标、主标题与副标题文本并返回按钮
            Text ic = CreateText(card, "IconText", icon, 22, ColGoldLight, TextAnchor.MiddleLeft, true);
            AddLayoutElement(ic.gameObject, 30);
            titleText = CreateText(card, "TitleText", title, 18, ColTextPrimary, TextAnchor.MiddleLeft, true);
            AddLayoutElement(titleText.gameObject, 28);
            subText = CreateText(card, "SubText", sub, 13, ColTextMuted, TextAnchor.MiddleLeft, false);
            AddLayoutElement(subText.gameObject, 36);
            return btn;
        }

        /// <summary>创建对局房间中的单个棋手座位卡并按前缀登记引用</summary>
        private static void CreateSeatCard(RectTransform parent, string prefix, UIReferenceCollector refs)
        {
            // 1. 创建座位卡底板与横向排布（执子圆点 + 棋手信息区）
            RectTransform card = CreatePanel(parent, prefix, ColCard, Vector2.zero);
            var hlg = card.gameObject.AddComponent<HorizontalLayoutGroup>();
            hlg.padding = new RectOffset(14, 14, 8, 8);
            hlg.spacing = 12;
            hlg.childAlignment = TextAnchor.MiddleLeft;
            hlg.childControlWidth = true;
            hlg.childControlHeight = true;
            hlg.childForceExpandWidth = false;
            hlg.childForceExpandHeight = false;

            var dotGo = new GameObject("StoneDot", typeof(RectTransform), typeof(Image));
            dotGo.transform.SetParent(card, false);
            dotGo.GetComponent<RectTransform>().sizeDelta = new Vector2(26, 26);
            ApplyRounded(dotGo.GetComponent<Image>(), true);
            AddLayoutElement(dotGo, 26, 26, 26, 26);

            // 2. 创建昵称与状态/积分副文本区域
            RectTransform info = CreateRect(card, "Info", new Vector2(190, 44));
            var infoLe = AddLayoutElement(info.gameObject, 44, -1, 44, 140);
            infoLe.flexibleWidth = 1f;
            var iVlg = info.gameObject.AddComponent<VerticalLayoutGroup>();
            iVlg.spacing = 2;
            iVlg.childControlWidth = true;
            iVlg.childControlHeight = true;
            iVlg.childForceExpandWidth = true;
            iVlg.childForceExpandHeight = false;

            Text nameTxt = CreateText(info, "NameText", "棋手", 15, ColTextPrimary, TextAnchor.MiddleLeft, true);
            AddLayoutElement(nameTxt.gameObject, 22);
            Text metaTxt = CreateText(info, "MetaText", "积分 1000 · 在线", 12, ColTextMuted, TextAnchor.MiddleLeft, false);
            metaTxt.supportRichText = true;
            AddLayoutElement(metaTxt.gameObject, 18);

            // 3. 按统一前缀将座位卡全部子引用注册到 UIReferenceCollector
            refs.SetEntry(prefix + UIRefKeyConst.GomokuRoom.SeatRootSuffix, card.gameObject);
            refs.SetEntry(prefix + UIRefKeyConst.GomokuRoom.SeatBgSuffix, card.GetComponent<Image>());
            refs.SetEntry(prefix + UIRefKeyConst.GomokuRoom.SeatDotSuffix, dotGo.GetComponent<Image>());
            refs.SetEntry(prefix + UIRefKeyConst.GomokuRoom.SeatNameSuffix, nameTxt);
            refs.SetEntry(prefix + UIRefKeyConst.GomokuRoom.SeatMetaSuffix, metaTxt);
        }

        /// <summary>创建带 Mask 视口与自适应高度 Content 的纵向 ScrollRect</summary>
        private static ScrollRect CreateVerticalScroll(Transform parent, string name, Vector2 offsetMin, Vector2 offsetMax, float spacing)
        {
            // 1. 创建外层滚动区域与带遮罩的 Viewport
            var go = new GameObject(name, typeof(RectTransform), typeof(ScrollRect), typeof(Image));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.offsetMin = offsetMin;
            rt.offsetMax = offsetMax;
            go.GetComponent<Image>().color = new Color(0, 0, 0, 0.01f);

            var vpGo = new GameObject("Viewport", typeof(RectTransform), typeof(Image), typeof(Mask));
            vpGo.transform.SetParent(go.transform, false);
            var vpRt = vpGo.GetComponent<RectTransform>();
            StretchFull(vpRt, 0);
            vpGo.GetComponent<Image>().color = Color.white;
            vpGo.GetComponent<Mask>().showMaskGraphic = false;

            // 2. 创建顶对齐自适应高度的 Content 容器
            var contentGo = new GameObject("Content", typeof(RectTransform), typeof(VerticalLayoutGroup), typeof(ContentSizeFitter));
            contentGo.transform.SetParent(vpGo.transform, false);
            var cRt = contentGo.GetComponent<RectTransform>();
            cRt.anchorMin = new Vector2(0, 1);
            cRt.anchorMax = new Vector2(1, 1);
            cRt.pivot = new Vector2(0.5f, 1);
            cRt.sizeDelta = Vector2.zero;

            var vlg = contentGo.GetComponent<VerticalLayoutGroup>();
            vlg.spacing = spacing;
            vlg.padding = new RectOffset(4, 4, 4, 4);
            vlg.childControlWidth = true;
            vlg.childControlHeight = true;
            vlg.childForceExpandWidth = true;
            vlg.childForceExpandHeight = false;

            var csf = contentGo.GetComponent<ContentSizeFitter>();
            csf.verticalFit = ContentSizeFitter.FitMode.PreferredSize;

            // 3. 绑定 ScrollRect 引用并配置纵向限位滚动参数
            var sr = go.GetComponent<ScrollRect>();
            sr.viewport = vpRt;
            sr.content = cRt;
            sr.horizontal = false;
            sr.vertical = true;
            sr.scrollSensitivity = 28f;
            sr.movementType = ScrollRect.MovementType.Clamped;

            return sr;
        }

        /// <summary>创建圆角胶囊样式标签面板并输出内部文本控件</summary>
        private static RectTransform CreatePill(Transform parent, string name, string textName, string text, Color bg, Color fg, float w, float h, out Text labelText)
        {
            // 1. 创建胶囊底板并应用全圆角九宫格图
            RectTransform pill = CreatePanel(parent, name, bg, new Vector2(w, h), false);
            ApplyRounded(pill.GetComponent<Image>(), true);

            // 2. 创建居中标签文本并返回胶囊节点
            labelText = CreateText(pill, textName, text, 13, fg, TextAnchor.MiddleCenter, false, 12);
            labelText.horizontalOverflow = HorizontalWrapMode.Overflow;
            return pill;
        }

        /// <summary>创建统一样式的圆角单行输入框 InputField</summary>
        private static InputField CreateInputField(Transform parent, string name, string placeholder, float height)
        {
            // 1. 创建输入框底板、圆角背景与细描边
            var go = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(InputField));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.sizeDelta = new Vector2(0, height);
            AddLayoutElement(go, height);

            var bg = go.GetComponent<Image>();
            bg.color = ColInputBg;
            ApplyRounded(bg, false);
            AddOutline(go, new Color(1, 1, 1, 0.14f), 1f);

            // 2. 创建占位提示与正文输入文本并绑定到 InputField
            Text ph = CreateText(rt, "Placeholder", placeholder, 14, ColTextMuted, TextAnchor.MiddleLeft, false, 14);
            ph.fontStyle = FontStyle.Normal;
            ph.verticalOverflow = VerticalWrapMode.Truncate;
            Text txt = CreateText(rt, "Text", string.Empty, 14, ColTextPrimary, TextAnchor.MiddleLeft, false, 14);
            txt.supportRichText = false;
            txt.verticalOverflow = VerticalWrapMode.Truncate;

            var input = go.GetComponent<InputField>();
            input.textComponent = txt;
            input.placeholder = ph;
            input.caretColor = ColGoldLight;
            input.selectionColor = UIThemeConst.Hex(UIThemeConst.AccentAmberHex, 0.35f);
            return input;
        }

        /// <summary>创建统一样式的圆角按钮并输出按钮标题文本</summary>
        private static Button CreateButton(Transform parent, string name, string label, Color bg, Color fg, float height, int fontSize, bool bold, out Text labelText)
        {
            // 1. 创建按钮对象并设置底色与圆角九宫格
            var go = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(Button));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.sizeDelta = new Vector2(120, height);

            var img = go.GetComponent<Image>();
            img.color = bg;
            ApplyRounded(img, false);

            // 2. 配置按钮多态过渡色与居中标签文本
            var btn = go.GetComponent<Button>();
            btn.targetGraphic = img;
            var colors = btn.colors;
            colors.normalColor = Color.white;
            colors.highlightedColor = new Color(1.08f, 1.08f, 1.08f, 1f);
            colors.pressedColor = new Color(0.86f, 0.86f, 0.86f, 1f);
            colors.disabledColor = new Color(0.6f, 0.6f, 0.6f, 0.45f);
            btn.colors = colors;

            labelText = CreateText(rt, "Text", label, fontSize, fg, TextAnchor.MiddleCenter, bold);
            labelText.horizontalOverflow = HorizontalWrapMode.Overflow;
            return btn;
        }

        /// <summary>创建铺满父容器并应用默认中文字体的 Text 控件</summary>
        private static Text CreateText(Transform parent, string name, string content, int fontSize, Color color, TextAnchor align, bool bold, float padX = 0)
        {
            // 1. 创建文本节点并按水平内边距铺满父级 RectTransform
            var go = new GameObject(name, typeof(RectTransform), typeof(Text));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.offsetMin = new Vector2(padX, 0);
            rt.offsetMax = new Vector2(-padX, 0);

            // 2. 设置字体、字号、颜色、对齐与溢出排版参数
            var txt = go.GetComponent<Text>();
            txt.font = UiFont;
            txt.text = content;
            txt.fontSize = fontSize;
            txt.color = color;
            txt.alignment = align;
            txt.fontStyle = bold ? FontStyle.Bold : FontStyle.Normal;
            txt.horizontalOverflow = HorizontalWrapMode.Wrap;
            txt.verticalOverflow = VerticalWrapMode.Overflow;
            return txt;
        }

        /// <summary>创建纯色或九宫格圆角矩形面板</summary>
        private static RectTransform CreatePanel(Transform parent, string name, Color color, Vector2 size, bool rounded = true)
        {
            // 1. 创建面板对象并设置尺寸、颜色及可选圆角 Sprite
            var go = new GameObject(name, typeof(RectTransform), typeof(Image));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.sizeDelta = size;
            var img = go.GetComponent<Image>();
            img.color = color;
            if (rounded) ApplyRounded(img, false);
            return rt;
        }

        /// <summary>为 Image 绑定九宫格矩形或胶囊圆角 Sprite</summary>
        private static void ApplyRounded(Image img, bool pill)
        {
            // 1. 按胶囊或普通圆角选择对应 Sprite 并切换为 Sliced 渲染模式
            if (img == null) return;
            Sprite sprite = pill ? RoundedPillSprite : RoundedRectSprite;
            if (sprite != null)
            {
                img.sprite = sprite;
                img.type = Image.Type.Sliced;
            }
        }

        /// <summary>创建仅含 RectTransform 的空布局容器节点</summary>
        private static RectTransform CreateRect(Transform parent, string name, Vector2 size)
        {
            // 1. 创建空容器并设置父节点与初始尺寸
            var go = new GameObject(name, typeof(RectTransform));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.sizeDelta = size;
            return rt;
        }

        /// <summary>为容器添加铺满全屏的纯色背景面板</summary>
        private static void AddFullBg(RectTransform parent, Color color)
        {
            // 1. 创建无圆角背景面板并拉伸至与父容器等大
            RectTransform bg = CreatePanel(parent, "Bg", color, Vector2.zero, false);
            StretchFull(bg, 0);
        }

        /// <summary>将 RectTransform 四边锚定铺满父节点并应用统一内缩边距</summary>
        private static void StretchFull(RectTransform rt, float inset)
        {
            // 1. 设置全拉伸锚点与四边等距内缩偏移
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.offsetMin = new Vector2(inset, inset);
            rt.offsetMax = new Vector2(-inset, -inset);
        }

        /// <summary>附加或更新 LayoutElement 尺寸约束，并同步回写 RectTransform.sizeDelta</summary>
        private static LayoutElement AddLayoutElement(
            GameObject go,
            float preferredHeight,
            float preferredWidth = -1,
            float minHeight = -1,
            float minWidth = -1)
        {
            // 1. 获取或挂载 LayoutElement 并写入非负的偏好/最小宽高
            var le = go.GetComponent<LayoutElement>() ?? go.AddComponent<LayoutElement>();
            if (preferredHeight >= 0) le.preferredHeight = preferredHeight;
            if (preferredWidth >= 0) le.preferredWidth = preferredWidth;
            if (minHeight >= 0) le.minHeight = minHeight;
            if (minWidth >= 0) le.minWidth = minWidth;

            // 2. 同步初始 sizeDelta，保证在 Prefab 预览时尺寸正确
            var rt = go.GetComponent<RectTransform>();
            if (rt != null)
            {
                Vector2 sz = rt.sizeDelta;
                if (preferredWidth >= 0) sz.x = preferredWidth;
                else if (minWidth >= 0 && sz.x <= 0) sz.x = minWidth;
                if (preferredHeight >= 0) sz.y = preferredHeight;
                else if (minHeight >= 0 && sz.y <= 0) sz.y = minHeight;
                rt.sizeDelta = sz;
            }
            return le;
        }

        /// <summary>为 UI 对象添加统一厚度的外描边效果</summary>
        private static void AddOutline(GameObject go, Color color, float dist)
        {
            // 1. 挂载 Outline 组件并设置描边颜色与偏移距离
            var outline = go.AddComponent<Outline>();
            outline.effectColor = color;
            outline.effectDistance = new Vector2(dist, -dist);
        }

        /// <summary>确保指定目录存在，若不存在则自动创建</summary>
        private static void EnsureDir(string dir)
        {
            // 1. 检测目录是否存在并按需递归创建
            if (!Directory.Exists(dir)) Directory.CreateDirectory(dir);
        }
    }
}
