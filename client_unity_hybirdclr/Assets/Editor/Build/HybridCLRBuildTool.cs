using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Security.Cryptography;
using HybridCLR.Commands;
using HybridCLR.Settings;
using ProtoBuf.Meta;
using SimpleRustActor.AOT.Constant;
using SimpleRustActor.AOT.Core;
using SimpleRustActor.AOT.HotUpdate;
using SimpleRustActor.AOT.Network;
using SimpleRustActor.Editor.UI;
using SimpleRustActor.HotUpdate.Config;
using SimpleRustActor.HotUpdate.Constant;
using SimpleRustActor.HotUpdate.Modules;
using SimpleRustActor.HotUpdate.Net;
using SimpleRustActor.HotUpdate.Proto;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditorInternal;
using UnityEngine;

namespace SimpleRustActor.Editor.Build
{
    /*
     功能：HybridCLR 配置同步、HotUpdate.dll.bytes 编译输出、Windows IL2CPP 环境检测与出包、
          以及全量核心闭环自动化验收脚本（支持 Unity CLI -executeMethod 无头调用）。
     */
    public static class HybridCLRBuildTool
    {
        private const string HotUpdateAsmdefPath = "Assets/Scripts/HotUpdate/SimpleRustActor.HotUpdate.asmdef";
        private const string HybridClrCompileOutputDir = "HybridCLRData/HotUpdateDlls/StandaloneWindows64";
        private const string HybridClrStrippedAotDir = "HybridCLRData/AssembliesPostIl2CppStrip/StandaloneWindows64";
        private const string Win64Il2CppBuildOutput = "Builds/Win64_IL2CPP/SimpleRustActorHybridCLR.exe";
        private const string BootScenePath = "Assets/Scenes/Boot.unity";

        /// <summary>同步 HybridCLRSettings，将 SimpleRustActor.HotUpdate 纳入热更新程序集清单</summary>
        [MenuItem("Tools/SimpleRustActor/Build/Sync HybridCLR Settings")]
        public static void SyncHybridCLRSettings()
        {
            var settings = HybridCLRSettings.instance;
            settings.enable = true;

            var hotUpdateAsmdef = AssetDatabase.LoadAssetAtPath<AssemblyDefinitionAsset>(HotUpdateAsmdefPath);
            if (hotUpdateAsmdef != null)
            {
                settings.hotUpdateAssemblyDefinitions = new[] { hotUpdateAsmdef };
            }

            settings.hotUpdateAssemblies = new[] { HotUpdateConst.HotUpdateAssemblyName };
            EditorUtility.SetDirty(settings);
            HybridCLRSettings.Save();
            AssetDatabase.SaveAssets();
            Debug.Log($"[HybridCLRBuildTool] 已同步 HybridCLRSettings: hotUpdateAssemblies=[{HotUpdateConst.HotUpdateAssemblyName}]");
        }

        /// <summary>编译 HotUpdate.dll 并同步至 Assets/StreamingAssets/HotUpdateDlls/HotUpdate.dll.bytes</summary>
        [MenuItem("Tools/SimpleRustActor/Build/Compile HotUpdate DLL (Win64)")]
        public static void CompileAndCopyHotUpdateDllWin64()
        {
            SyncHybridCLRSettings();

            string projectRoot = Path.GetFullPath(Path.Combine(Application.dataPath, ".."));
            string compileDir = Path.Combine(projectRoot, HybridClrCompileOutputDir);
            Directory.CreateDirectory(compileDir);

            CompileDllCommand.CompileDll(compileDir, BuildTarget.StandaloneWindows64, false);

            string srcDll = Path.Combine(compileDir, HotUpdateConst.HotUpdateAssemblyName + ".dll");
            if (!File.Exists(srcDll))
            {
                throw new FileNotFoundException($"[HybridCLRBuildTool] 未找到编译产出的热更程序集: {srcDll}", srcDll);
            }

            string dstDir = Path.Combine(Application.streamingAssetsPath, HotUpdateConst.HotUpdateDllDir);
            Directory.CreateDirectory(dstDir);
            string dstBytes = Path.Combine(dstDir, HotUpdateConst.HotUpdateDllFileName);
            File.Copy(srcDll, dstBytes, true);

            CopyStrippedAotMetadataIfPresent(projectRoot);
            AssetDatabase.Refresh();

            var info = new FileInfo(dstBytes);
            Debug.Log($"[HybridCLRBuildTool] HotUpdate.dll.bytes 生成成功: {dstBytes} ({info.Length} bytes)");
        }

        /// <summary>检测当前本机 Unity 安装目录是否已安装 Windows Build Support (IL2CPP) 模块</summary>
        public static bool IsWindowsIl2CppInstalled(out string checkedPath)
        {
            string editorDir = Path.GetDirectoryName(EditorApplication.applicationPath) ?? string.Empty;
            checkedPath = Path.Combine(
                editorDir,
                "Data",
                "PlaybackEngines",
                "windowsstandalonesupport",
                "Variations",
                "win64_player_nondevelopment_il2cpp");
            return Directory.Exists(checkedPath);
        }

        /// <summary>执行完整 Windows x64 IL2CPP + HybridCLR 出包（自动检测 IL2CPP 模块是否安装）</summary>
        [MenuItem("Tools/SimpleRustActor/Build/Build Windows x64 (IL2CPP + HybridCLR)")]
        public static void BuildWindowsIl2Cpp()
        {
            if (!IsWindowsIl2CppInstalled(out string il2cppPath))
            {
                string msg =
                    "[HybridCLRBuildTool] 未检测到 Windows Build Support (IL2CPP) 模块。\n" +
                    $"检测路径: {il2cppPath}\n" +
                    "请打开 Unity Hub -> Installs -> 2022.3.62f3c1 -> Add Modules -> 勾选 'Windows Build Support (IL2CPP)' 安装后再执行此构建。";
                Debug.LogWarning(msg);
                if (!Application.isBatchMode)
                {
                    EditorUtility.DisplayDialog("缺少 Windows IL2CPP 模块", msg, "知道了");
                }
                return;
            }

            SyncHybridCLRSettings();
            UIPrefabBuilder.BuildAll();
            PlayerSettings.SetScriptingBackend(BuildTargetGroup.Standalone, ScriptingImplementation.IL2CPP);
            PlayerSettings.SetApiCompatibilityLevel(BuildTargetGroup.Standalone, ApiCompatibilityLevel.NET_Standard);

            PrebuildCommand.GenerateAll();
            CompileAndCopyHotUpdateDllWin64();

            string projectRoot = Path.GetFullPath(Path.Combine(Application.dataPath, ".."));
            string outputExe = Path.Combine(projectRoot, Win64Il2CppBuildOutput);
            Directory.CreateDirectory(Path.GetDirectoryName(outputExe) ?? projectRoot);

            var options = new BuildPlayerOptions
            {
                scenes = new[] { BootScenePath },
                locationPathName = outputExe,
                target = BuildTarget.StandaloneWindows64,
                options = BuildOptions.None
            };

            BuildReport report = BuildPipeline.BuildPlayer(options);
            if (report.summary.result != BuildResult.Succeeded)
            {
                throw new Exception($"[HybridCLRBuildTool] Windows IL2CPP 构建失败: {report.summary.result}");
            }

            Debug.Log($"[HybridCLRBuildTool] Windows x64 IL2CPP + HybridCLR 出包成功: {outputExe}");
        }

        /// <summary>CLI 全套自动化验收入口：生成 Prefab -> 编译 HotUpdate.dll.bytes -> 执行全量闭环自检 -> IL2CPP 就绪检测</summary>
        [MenuItem("Tools/SimpleRustActor/Verify/Run Full CLI Verification")]
        public static void RunFullVerificationFromCLI()
        {
            UIPrefabBuilder.BuildAll();
            CompileAndCopyHotUpdateDllWin64();
            RunCoreSelfTests();

            if (IsWindowsIl2CppInstalled(out string il2cppPath))
            {
                Debug.Log($"[Verification] 检测到 Windows IL2CPP 模块已安装 ({il2cppPath})，继续执行 IL2CPP 出包...");
                BuildWindowsIl2Cpp();
            }
            else
            {
                Debug.Log($"[Verification] 当前环境未安装 Windows Build Support (IL2CPP) ({il2cppPath})，已完成 Editor 编译、Prefab 生成、HotUpdate.dll.bytes 产出与全量核心闭环自检。补装 IL2CPP 模块后可执行 HybridCLRBuildTool.BuildWindowsIl2Cpp 一键出包。");
            }
        }

        /// <summary>核心闭环自动化自检：protobuf-net / Luban JSON / CryptClientCodec / HotUpdateBootstrap / UI Prefab 完整性</summary>
        [MenuItem("Tools/SimpleRustActor/Verify/Run Core Self Tests")]
        public static void RunCoreSelfTests()
        {
            Debug.Log("[SelfTest] ===== 开始执行 HybridCLR + protobuf-net + Luban 核心闭环自检 =====");

            VerifyCompiledHotUpdateDll();
            VerifyProtobufNetRoundTrip();
            VerifyLubanConfigManager();
            VerifyCryptClientCodecRoundTrip();
            VerifyHotUpdateEntryAndPrefabs();

            Debug.Log("[SelfTest] ===== 全部 5 项核心闭环自检 100% 通过！=====");
        }

        private static void VerifyCompiledHotUpdateDll()
        {
            if (!HotUpdateLoader.Current.VerifyCompiledHotUpdateDll(out int size, out string err))
            {
                throw new Exception($"[SelfTest] HotUpdate.dll.bytes 校验失败: {err}");
            }
            Debug.Log($"[SelfTest] [PASS 1/5] HotUpdate.dll.bytes 存在且 PE 头有效 ({size} bytes)");
        }

        private static void VerifyProtobufNetRoundTrip()
        {
            HotUpdateBootstrap.ConfigureProtobufNetForAot();
            if (RuntimeTypeModel.Default.AutoCompile)
            {
                throw new Exception("[SelfTest] RuntimeTypeModel.Default.AutoCompile 必须为 false 以兼容 IL2CPP");
            }

            // 1. 测试复杂业务消息（含 int64 / enum / repeated / nested message / string / bool）往返编解码
            var snapshot = new GomokuRoomSnapshotPush
            {
                RoomId = 9007199254740993L,
                CurrentTurn = GomokuPieceColor.GomokuPieceBlack,
                TotalSteps = 3,
                Finished = false,
                PendingDrawOfferBy = 1000000000001L,
                LastMove = new GomokuMoveRecord
                {
                    Step = 3,
                    X = 7,
                    Y = 7,
                    Color = GomokuPieceColor.GomokuPieceBlack,
                    PlayerId = 1000000000001L,
                    Timestamp = 1766463377123L
                },
                Board = new List<int> { 0, 1, 2, 0, 1 },
                Players = new List<GomokuRoomPlayerInfo>
                {
                    new GomokuRoomPlayerInfo
                    {
                        Color = GomokuPieceColor.GomokuPieceBlack,
                        Online = true,
                        Brief = new PlayerBrief
                        {
                            PlayerId = 1000000000001L,
                            Nickname = "清风棋客",
                            Score = 1050,
                            Beans = 2500L,
                            Online = true,
                            SectorId = 1,
                            GomokuStats = new GomokuStatsBrief { Wins = 5, Losses = 2, Draws = 1 }
                        }
                    }
                },
                RecentChats = new List<ChatMessage>
                {
                    new ChatMessage
                    {
                        MsgUid = 7777777777L,
                        Channel = ChatChannel.ChatRoom,
                        SenderId = 1000000000001L,
                        SenderName = "清风棋客",
                        TargetId = 9007199254740993L,
                        Content = "请多多指教！",
                        Timestamp = 1766463377999L
                    }
                }
            };

            byte[] packet = ProtoCodec.EncodeClientMsg(snapshot);
            if (!ProtoCodec.TryDecodeClientMsg(packet, out MsgId msgId, out byte[] body))
            {
                throw new Exception("[SelfTest] 解码 ClientMsg 失败");
            }
            if (msgId != MsgId.MsgGomokuRoomSnapshotPush)
            {
                throw new Exception($"[SelfTest] MsgId 不匹配: {msgId}");
            }

            var decoded = (GomokuRoomSnapshotPush)ProtoCodec.DecodeBody(typeof(GomokuRoomSnapshotPush), body);
            if (decoded.RoomId != snapshot.RoomId
                || decoded.CurrentTurn != snapshot.CurrentTurn
                || decoded.LastMove == null
                || decoded.LastMove.Timestamp != snapshot.LastMove.Timestamp
                || decoded.Board.Count != snapshot.Board.Count
                || decoded.Players.Count != 1
                || decoded.Players[0].Brief.Nickname != "清风棋客"
                || decoded.RecentChats.Count != 1
                || decoded.RecentChats[0].Content != "请多多指教！")
            {
                throw new Exception("[SelfTest] GomokuRoomSnapshotPush 往返字段校验失败");
            }

            // 2. 遍历 ProtoMsgRegistry 全部已注册消息类型，验证全部可零报错完成 Serialize/Deserialize
            int testedCount = 0;
            foreach (KeyValuePair<MsgId, Type> kv in ProtoMsgRegistry.AllMappings)
            {
                object instance = Activator.CreateInstance(kv.Value);
                byte[] raw = ProtoCodec.EncodeClientMsg(kv.Key, instance);
                if (!ProtoCodec.TryDecodeClientMsg(raw, out MsgId decodedId, out byte[] inner) || decodedId != kv.Key)
                {
                    throw new Exception($"[SelfTest] 全量协议校验失败: {kv.Key}");
                }
                object restored = ProtoCodec.DecodeBody(kv.Value, inner);
                if (restored == null || restored.GetType() != kv.Value)
                {
                    throw new Exception($"[SelfTest] 全量协议还原类型不匹配: {kv.Key}");
                }
                testedCount++;
            }

            Debug.Log($"[SelfTest] [PASS 2/5] protobuf-net v3 (AutoCompile=false) 全量 {testedCount} 条协议与复杂 int64/repeated 往返编解码通过");
        }

        private static void VerifyLubanConfigManager()
        {
            ConfigManager.Init();
            var g = ConfigManager.Global;
            var ranks = ConfigManager.GetRankList();
            var shops = ConfigManager.GetShopList();

            if (g == null || g.BoardSize <= 0 || string.IsNullOrEmpty(g.DefaultSectorName))
            {
                throw new Exception("[SelfTest] Luban TbGlobalConfig 加载异常");
            }
            if (ranks.Count < 2 || shops.Count < 1)
            {
                throw new Exception($"[SelfTest] Luban 排行榜或商城表条数异常: ranks={ranks.Count}, shops={shops.Count}");
            }

            Debug.Log($"[SelfTest] [PASS 3/5] Luban Newtonsoft.Json 配置加载通过 (sector={g.DefaultSectorName}, board={g.BoardSize}, entryFee={g.MatchEntryFee}, ranks={ranks.Count}, shops={shops.Count})");
        }

        private static void VerifyCryptClientCodecRoundTrip()
        {
            using (var client = new CryptClientCodec())
            {
                byte[] handshakeFrame = client.CreateHandshakeFrame();
                var serverRecv = new List<byte>(handshakeFrame);
                if (!CryptClientCodec.TryReadVarint32Frame(serverRecv, out byte[] spkiDer) || spkiDer.Length < 100)
                {
                    throw new Exception("[SelfTest] 握手帧 SPKI DER 提取失败");
                }

                // 模拟服务端解析 SPKI DER、随机生成 AES-128 密钥并 RSAES-PKCS1-V1_5 加密回传
                byte[] aesKey = new byte[NetConst.AesKeyByteLength];
                using (var rng = RandomNumberGenerator.Create())
                {
                    rng.GetBytes(aesKey);
                }

                byte[] encryptedKey;
                RSAParameters parsedPub = DecodeRsaPublicKeySpkiDer(spkiDer);
                using (var serverRsa = RSA.Create())
                {
                    serverRsa.ImportParameters(parsedPub);
                    encryptedKey = serverRsa.Encrypt(aesKey, RSAEncryptionPadding.Pkcs1);
                }

                byte[] serverHandshakeResp = CryptClientCodec.PrependVarint32(encryptedKey);
                var outPayloads = new List<byte[]>();
                client.FeedChunk(serverHandshakeResp, serverHandshakeResp.Length, out bool handshakeDone, outPayloads);
                if (!handshakeDone || !client.IsHandshakeDone)
                {
                    throw new Exception("[SelfTest] 客户端 RSA 解密 AES 密钥握手失败");
                }

                // 验证客户端加密帧 -> 服务端解密，以及服务端分片粘包 -> 客户端解密
                byte[] samplePlain = ProtoCodec.EncodeClientMsg(new HeartBeatReq { ClientTime = 1766463377000L });
                byte[] clientFrame = client.EncodeFrame(samplePlain);
                var sBuf = new List<byte>(clientFrame);
                if (!CryptClientCodec.TryReadVarint32Frame(sBuf, out byte[] cipherFromClient))
                {
                    throw new Exception("[SelfTest] 服务端拆解客户端加密帧失败");
                }
                byte[] serverDecrypted = CryptClientCodec.AesEcbDecrypt(cipherFromClient, aesKey);
                if (!serverDecrypted.SequenceEqual(samplePlain))
                {
                    throw new Exception("[SelfTest] 客户端 AES 加密与服务端解密字节不一致");
                }

                byte[] serverCipherFrame = CryptClientCodec.PrependVarint32(CryptClientCodec.AesEcbEncrypt(samplePlain, aesKey));
                outPayloads.Clear();
                // 故意拆成 2 个半包喂入验证粘包/半包处理
                int split = serverCipherFrame.Length / 2;
                client.FeedChunk(serverCipherFrame, split, out _, outPayloads);
                byte[] rest = serverCipherFrame.Skip(split).ToArray();
                client.FeedChunk(rest, rest.Length, out _, outPayloads);

                if (outPayloads.Count != 1 || !outPayloads[0].SequenceEqual(samplePlain))
                {
                    throw new Exception("[SelfTest] 客户端半包合并与 AES 解密失败");
                }
            }

            // 额外验证 Newtonsoft.Json Portal /game 解析
            string wsUrl = UIRuntimeHelper.ParsePortalGameWsUrl("{\"ip\":\"127.0.0.1\",\"port\":20001}");
            if (wsUrl != "ws://127.0.0.1:20001/ws")
            {
                throw new Exception($"[SelfTest] Portal JSON 解析失败: {wsUrl}");
            }

            Debug.Log("[SelfTest] [PASS 4/5] CryptClientCodec RSA-1024/AES-128-ECB/varint32 分片加解密 + Portal JSON 解析闭环通过");
        }

        private static void VerifyHotUpdateEntryAndPrefabs()
        {
            Assembly hotUpdateAsm = HotUpdateLoader.Current.LoadHotUpdateAssembly(true);
            Type entryType = HotUpdateBootstrap.Instance.ResolveEntryType(hotUpdateAsm);
            if (entryType.GetMethod(HotUpdateConst.EntryStartMethodName) == null
                || entryType.GetMethod(HotUpdateConst.EntryUpdateMethodName, new[] { typeof(float) }) == null
                || entryType.GetMethod(HotUpdateConst.EntryShutdownMethodName) == null)
            {
                throw new Exception("[SelfTest] HotUpdate.GameApp 生命周期入口方法缺失");
            }

            string[] requiredPrefabs =
            {
                UIWindowConst.LoginUI,
                UIWindowConst.LobbyUI,
                UIWindowConst.GomokuRoomUI,
                UIWindowConst.DrawOfferModalUI,
                UIWindowConst.GameOverModalUI,
                UIWindowConst.ShopModalUI,
                UIWindowConst.RankModalUI,
                UIWindowConst.ReplayModalUI,
                UIWindowConst.ToastUI,
                UIWindowConst.WaitingUI,
            };

            foreach (string prefabName in requiredPrefabs)
            {
                GameObject prefab = Resources.Load<GameObject>(prefabName);
                if (prefab == null)
                {
                    throw new Exception($"[SelfTest] Resources 中缺少 Prefab: {prefabName}");
                }
                if (prefab.GetComponent<UIReferenceCollector>() == null)
                {
                    throw new Exception($"[SelfTest] Prefab 缺少 UIReferenceCollector: {prefabName}");
                }
            }

            if (ModuleRegistry.RegisteredWindowCount != 8)
            {
                throw new Exception($"[SelfTest] ModuleRegistry 窗口注册数量不符: {ModuleRegistry.RegisteredWindowCount}");
            }

            Debug.Log($"[SelfTest] [PASS 5/5] HotUpdateBootstrap 反射入口 ({entryType.FullName})、{requiredPrefabs.Length} 个 Prefab 与 8 业务窗口注册检查通过");
        }

        /// <summary>纯托管解码 X.509 SPKI DER，校验客户端握手公钥格式并提取 Modulus/Exponent</summary>
        private static RSAParameters DecodeRsaPublicKeySpkiDer(byte[] spkiDer)
        {
            int pos = 0;
            ReadDerTagAndLength(spkiDer, ref pos, 0x30); // outer SEQUENCE
            int algoLen = ReadDerTagAndLength(spkiDer, ref pos, 0x30); // AlgorithmIdentifier SEQUENCE
            pos += algoLen;
            ReadDerTagAndLength(spkiDer, ref pos, 0x03); // BIT STRING
            if (spkiDer[pos++] != 0x00) throw new InvalidDataException("SPKI BIT STRING 未使用位不为 0");
            ReadDerTagAndLength(spkiDer, ref pos, 0x30); // RSAPublicKey SEQUENCE
            byte[] modulus = ReadDerUnsignedInteger(spkiDer, ref pos);
            byte[] exponent = ReadDerUnsignedInteger(spkiDer, ref pos);
            return new RSAParameters { Modulus = modulus, Exponent = exponent };
        }

        private static int ReadDerTagAndLength(byte[] data, ref int pos, byte expectedTag)
        {
            if (data[pos++] != expectedTag)
            {
                throw new InvalidDataException($"DER Tag 不匹配，期望 0x{expectedTag:X2}");
            }
            int first = data[pos++];
            if ((first & 0x80) == 0) return first;
            int count = first & 0x7F;
            int len = 0;
            for (int i = 0; i < count; i++)
            {
                len = (len << 8) | data[pos++];
            }
            return len;
        }

        private static byte[] ReadDerUnsignedInteger(byte[] data, ref int pos)
        {
            int len = ReadDerTagAndLength(data, ref pos, 0x02);
            int start = pos;
            pos += len;
            while (len > 1 && data[start] == 0x00)
            {
                start++;
                len--;
            }
            var result = new byte[len];
            Buffer.BlockCopy(data, start, result, 0, len);
            return result;
        }

        private static void CopyStrippedAotMetadataIfPresent(string projectRoot)
        {
            string strippedDir = Path.Combine(projectRoot, HybridClrStrippedAotDir);
            if (!Directory.Exists(strippedDir)) return;

            string dstAotDir = Path.Combine(Application.streamingAssetsPath, HotUpdateConst.AotMetadataSubDir);
            Directory.CreateDirectory(dstAotDir);

            int copied = 0;
            foreach (string dllName in HotUpdateConst.DefaultAotMetadataAssemblies)
            {
                string srcPath = Path.Combine(strippedDir, dllName);
                if (!File.Exists(srcPath)) continue;
                string dstPath = Path.Combine(dstAotDir, dllName + ".bytes");
                File.Copy(srcPath, dstPath, true);
                copied++;
            }

            if (copied > 0)
            {
                Debug.Log($"[HybridCLRBuildTool] 已同步 {copied} 个裁剪后 AOT 补充元数据 DLL 至 {dstAotDir}");
            }
        }
    }
}
