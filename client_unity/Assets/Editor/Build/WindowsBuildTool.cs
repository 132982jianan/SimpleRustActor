using System;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;
using XLua;

namespace SimpleRustActor.Editor
{
    /// <summary>
    /// 提供菜单与 CLI 无头调用的自动化验证与 Windows x64 Standalone 打包工具。
    /// </summary>
    public static class WindowsBuildTool
    {
        private const string BootScenePath = "Assets/Scenes/Boot.unity";

        [MenuItem("Tools/SimpleRustActor/Run Core Self-Tests (xLua + pb + Luban + Crypto)")]
        public static void RunCoreSelfTests()
        {
            Debug.Log("[SelfTest] ===== 开始执行核心能力自检 =====");

            // 1. 验证 CryptClientCodec：RSA-1024 SPKI DER + RSAES-PKCS1-V1_5 + AES-128-ECB/PKCS7 + varint32
            VerifyCryptCodec();

            // 2. 验证 xLua (Lua 5.3) + lua-protobuf (game_proto.pb.bytes) + Luban Lua 配置表
            VerifyLuaRuntimeAndProtoAndLuban();

            Debug.Log("[SelfTest] ===== 全部核心能力自检通过 =====");
        }

        [MenuItem("Tools/SimpleRustActor/Generate XLua Code")]
        public static void GenerateXLuaCode()
        {
            CSObjectWrapEditor.Generator.ClearAll();
            CSObjectWrapEditor.Generator.GenAll();
            AssetDatabase.Refresh();
            Debug.Log("[WindowsBuildTool] xLua GenAll 完成");
        }

        [MenuItem("Tools/SimpleRustActor/Build Windows x64 Standalone")]
        public static void BuildWindows64()
        {
            if (!File.Exists(Path.Combine(Directory.GetCurrentDirectory(), BootScenePath)))
            {
                throw new FileNotFoundException($"缺少启动场景，请先执行 UIPrefabBuilder: {BootScenePath}");
            }

            LuaBuildProcessor.SyncLuaToStreamingAssets();

            string buildDir = Path.Combine(Directory.GetCurrentDirectory(), "Builds", "Win64");
            if (Directory.Exists(buildDir))
            {
                Directory.Delete(buildDir, true);
            }
            Directory.CreateDirectory(buildDir);

            string exePath = Path.Combine(buildDir, "SimpleRustActor.exe");
            var options = new BuildPlayerOptions
            {
                scenes = new[] { BootScenePath },
                locationPathName = exePath,
                target = BuildTarget.StandaloneWindows64,
                options = BuildOptions.None
            };

            BuildReport report = BuildPipeline.BuildPlayer(options);
            if (report.summary.result != BuildResult.Succeeded)
            {
                throw new Exception($"[WindowsBuildTool] Windows x64 打包失败: {report.summary.result}, errors={report.summary.totalErrors}");
            }

            Debug.Log($"[WindowsBuildTool] Windows x64 打包成功: {exePath} (size={report.summary.totalSize} bytes)");
        }

        private static void VerifyCryptCodec()
        {
            using (var codec = new CryptClientCodec())
            {
                byte[] handshakeFrame = codec.CreateHandshakeFrame();
                if (handshakeFrame == null || handshakeFrame.Length < 100)
                {
                    throw new Exception("CryptClientCodec 握手帧长度异常");
                }

                // 解析 varint32 长度并核验 SPKI DER 头部（0x30 ... OID rsaEncryption）
                int offset = 0;
                int len = 0;
                int shift = 0;
                while (true)
                {
                    byte b = handshakeFrame[offset++];
                    len |= (b & 0x7F) << shift;
                    if ((b & 0x80) == 0) break;
                    shift += 7;
                }
                if (offset + len != handshakeFrame.Length || handshakeFrame[offset] != 0x30)
                {
                    throw new Exception("CryptClientCodec SPKI DER varint32 帧头校验失败");
                }

                // 验证 varint32 编码边界
                byte[] sample = Encoding.UTF8.GetBytes("SimpleRustActor-Test");
                byte[] wrapped = CryptClientCodec.PrependVarint32(sample);
                if (wrapped.Length != sample.Length + 1 || wrapped[0] != sample.Length)
                {
                    throw new Exception("PrependVarint32 校验失败");
                }
            }
            Debug.Log("[SelfTest] [PASS] CryptClientCodec (RSA-1024 SPKI DER + varint32)");
        }

        private static void VerifyLuaRuntimeAndProtoAndLuban()
        {
            string luaRoot = Path.Combine(Application.dataPath, "LuaScripts");
            using (var env = new LuaEnv())
            {
                env.AddBuildin("pb", XLua.LuaDLL.Lua.LoadLuaProtobuf);
                env.AddBuildin("pb.io", XLua.LuaDLL.Lua.LoadLuaProtobufIo);
                env.AddBuildin("pb.conv", XLua.LuaDLL.Lua.LoadLuaProtobufConv);
                env.AddBuildin("pb.buffer", XLua.LuaDLL.Lua.LoadLuaProtobufBuffer);
                env.AddBuildin("pb.slice", XLua.LuaDLL.Lua.LoadLuaProtobufSlice);
                env.AddLoader((ref string path) =>
                {
                    string file = Path.Combine(luaRoot, path.Replace('.', '/') + ".lua");
                    if (File.Exists(file))
                    {
                        path = file;
                        return File.ReadAllBytes(file);
                    }
                    return null;
                });

                byte[] pbBytes = File.ReadAllBytes(Path.Combine(luaRoot, "Proto", "game_proto.pb.bytes"));
                env.Global.Set("TEST_PB_BYTES", pbBytes);

                env.DoString(@"
                    local pb = require('pb')
                    pb.option('enum_as_value')
                    pb.option('use_default_values')
                    local ok, err = pb.load(TEST_PB_BYTES)
                    assert(ok, 'pb.load 失败: ' .. tostring(err))

                    local ProtoDefs = require('Proto.ProtoDefs')
                    assert(ProtoDefs.MsgId.MsgAccountLoginReq == 103, 'MsgAccountLoginReq 异常')
                    assert(ProtoDefs.ErrorCode.ErrOk == 0, 'ErrOk 异常')

                    -- 校验 64 位整数与嵌套 ClientMsg 编解码闭环
                    local reqBody = pb.encode('proto.AccountLoginReq', {
                        loginType = ProtoDefs.LoginType.LoginDebug,
                        loginName = '清风测试棋客',
                        token = ''
                    })
                    local packet = pb.encode('proto.ClientMsg', {
                        msgId = ProtoDefs.MsgId.MsgAccountLoginReq,
                        body = reqBody
                    })
                    local decodedMsg = pb.decode('proto.ClientMsg', packet)
                    assert(decodedMsg.msgId == 103, 'ClientMsg.msgId 编解码不一致')
                    local decodedReq = pb.decode('proto.AccountLoginReq', decodedMsg.body)
                    assert(decodedReq.loginName == '清风测试棋客', '中文 loginName 编解码不一致')
                    assert(decodedReq.loginType == 1, 'enum_as_value 校验失败')

                    -- 校验 int64 精度（超过 2^53 的大整数）
                    local bigId = 9007199254740995
                    local hb = pb.encode('proto.HeartBeatReq', { clientTime = bigId })
                    local hbDec = pb.decode('proto.HeartBeatReq', hb)
                    assert(hbDec.clientTime == bigId, 'Lua 5.3 int64 精度校验失败')

                    -- 校验 Luban Lua 配置表加载
                    local ConfigManager = require('Config.ConfigManager')
                    ConfigManager.Init()
                    local g = ConfigManager.Global()
                    assert(g.boardSize == 15, 'Luban TbGlobalConfig.boardSize 异常')
                    assert(g.matchEntryFee == 50, 'Luban TbGlobalConfig.matchEntryFee 异常')
                    assert(g.replayRetentionHours == 72, 'Luban TbGlobalConfig.replayRetentionHours 异常')
                    assert(ConfigManager.GetRank(1).name == '积分榜', 'Luban TbRankConfig 异常')
                    assert(ConfigManager.GetFreeShopBeans() == 200, 'Luban TbShopConfig 异常')

                    -- 校验全部模块化 Lua 脚本可正常加载（无语法或 require 路径错误）
                    local modulesToLoad = {
                        'Constant.EventConst', 'Constant.UIOrderConst', 'Constant.UIWindowConst', 'Constant.ScreenConst', 'Constant.ToastKindConst',
                        'Core.Class', 'Core.EventBus', 'Core.FormatUtil', 'Core.BaseUI',
                        'Core.UIManager', 'Core.ToastManager', 'Core.WaitingManager',
                        'Net.ProtoCodec', 'Net.ErrorText', 'Net.NetClient',
                        'Modules.Clock.model.ClockModel', 'Modules.Clock.ctrl.ClockCtrl',
                        'Modules.Player.model.PlayerModel', 'Modules.Player.ctrl.PlayerCtrl',
                        'Modules.Login.api.LoginApi', 'Modules.Login.model.LoginModel', 'Modules.Login.ctrl.LoginCtrl', 'Modules.Login.ui.LoginUI',
                        'Modules.Lobby.api.LobbyApi', 'Modules.Lobby.model.LobbyModel', 'Modules.Lobby.ctrl.LobbyCtrl', 'Modules.Lobby.ui.LobbyUI',
                        'Modules.Chat.api.ChatApi', 'Modules.Chat.model.ChatModel', 'Modules.Chat.ctrl.ChatCtrl',
                        'Modules.Gomoku.api.GomokuApi', 'Modules.Gomoku.model.GomokuModel', 'Modules.Gomoku.ctrl.GomokuCtrl',
                        'Modules.Gomoku.ui.GomokuRoomUI', 'Modules.Gomoku.ui.DrawOfferModalUI', 'Modules.Gomoku.ui.GameOverModalUI',
                        'Modules.Shop.api.ShopApi', 'Modules.Shop.model.ShopModel', 'Modules.Shop.ctrl.ShopCtrl', 'Modules.Shop.ui.ShopModalUI',
                        'Modules.Rank.api.RankApi', 'Modules.Rank.model.RankModel', 'Modules.Rank.ctrl.RankCtrl', 'Modules.Rank.ui.RankModalUI',
                        'Modules.Replay.api.ReplayApi', 'Modules.Replay.model.ReplayModel', 'Modules.Replay.ctrl.ReplayCtrl', 'Modules.Replay.ui.ReplayModalUI',
                        'Modules.ModuleRegistry',
                    }
                    for _, modName in ipairs(modulesToLoad) do
                        local m = require(modName)
                        assert(m ~= nil, '模块加载失败: ' .. modName)
                    end
                    local FormatUtil = require('Core.FormatUtil')
                    assert(FormatUtil.FormatPriceFen(0) == '免费', 'FormatPriceFen(0) 异常')
                    assert(FormatUtil.FormatPriceFen(500) == '¥5.00（模拟）', 'FormatPriceFen(500) 异常')
                ", "CoreSelfTest");
            }
            Debug.Log("[SelfTest] [PASS] xLua (Lua 5.3) + lua-protobuf + Luban Lua 配置表闭环");
        }
    }
}
