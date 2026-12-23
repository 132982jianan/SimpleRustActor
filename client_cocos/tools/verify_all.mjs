import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

const __dir = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const COCOS_ROOT = path.resolve(__dir, '..');
const REPO_ROOT = path.resolve(COCOS_ROOT, '..');
const require = createRequire(import.meta.url);

function transpileAndRunCjs(tsFilePath, moduleResolver) {
  const source = fs.readFileSync(tsFilePath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
    fileName: tsFilePath,
  }).outputText;

  const mod = { exports: {} };
  const fn = new vm.Script(`(function(exports, require, module) {\n${transpiled}\n})`, {
    filename: tsFilePath,
  }).runInThisContext();

  fn(mod.exports, (id) => {
    if (moduleResolver) {
      const resolved = moduleResolver(id);
      if (resolved !== undefined) return resolved;
    }
    return require(id);
  }, mod);
  return mod.exports;
}

// ==================== 1. CryptClientCodec 与 client_vue node-forge 双向交叉校验 ====================
async function verifyCryptoCrossCheck() {
  const netConstMod = transpileAndRunCjs(
    path.join(COCOS_ROOT, 'assets', 'scripts', 'constant', 'NetConst.ts'),
  );
  const codecMod = transpileAndRunCjs(
    path.join(COCOS_ROOT, 'assets', 'scripts', 'net', 'CryptClientCodec.ts'),
    (id) => (id.endsWith('NetConst') ? netConstMod : undefined),
  );

  const vueForgePath = path.join(REPO_ROOT, 'client_vue', 'node_modules', 'node-forge');
  const forge = require(vueForgePath);

  const { CryptClientCodec, prependVarint32, tryReadVarint32Frame } = codecMod;
  const codec = new CryptClientCodec();
  assert.equal(codec.isHandshakeDone(), false);

  // 客户端生成 1024-bit RSA SPKI DER 握手帧
  const handshakeFrame = codec.createHandshakeFrame();
  const parsedFrame = tryReadVarint32Frame(handshakeFrame);
  assert.ok(parsedFrame && parsedFrame.remaining.length === 0, '握手帧 varint32 解析失败');

  // 服务端侧（用 client_vue 的 node-forge 模拟）解析客户端 SPKI DER 公钥并加密 16 字节 AES-128 密钥
  const derBin = Buffer.from(parsedFrame.body).toString('binary');
  const asn1 = forge.asn1.fromDer(derBin);
  const clientPubKey = forge.pki.publicKeyFromAsn1(asn1);

  const aesKeyBytes = crypto.randomBytes(16);
  const aesKeyBin = aesKeyBytes.toString('binary');
  const rsaEncryptedBin = clientPubKey.encrypt(aesKeyBin, 'RSAES-PKCS1-V1_5');
  const serverHandshakeFrame = prependVarint32(
    Uint8Array.from(Buffer.from(rsaEncryptedBin, 'binary')),
  );

  // 故意按半包拆分为两段喂入 feedChunk
  const part1 = codec.feedChunk(serverHandshakeFrame.subarray(0, 17));
  assert.equal(part1.handshakeJustFinished, false);
  const part2 = codec.feedChunk(serverHandshakeFrame.subarray(17));
  assert.equal(part2.handshakeJustFinished, true);
  assert.equal(codec.isHandshakeDone(), true);

  // 双向多长度明文加解密 + 粘包/半包重组校验
  const testLengths = [0, 1, 7, 15, 16, 17, 31, 32, 255, 1024, 4096];
  const serverOutChunks = [];
  const expectedFromServer = [];

  for (const len of testLengths) {
    const plain = Uint8Array.from(crypto.randomBytes(len));

    // Cocos 加密 -> node-forge 解密
    const c2sFrame = codec.encodeFrame(plain);
    const c2sBody = tryReadVarint32Frame(c2sFrame).body;
    const decipher = forge.cipher.createDecipher('AES-ECB', aesKeyBin);
    decipher.start();
    decipher.update(forge.util.createBuffer(Buffer.from(c2sBody).toString('binary'), 'raw'));
    assert.equal(decipher.finish(), true, `node-forge 解密 len=${len} 失败`);
    const decryptedByForge = Uint8Array.from(Buffer.from(decipher.output.getBytes(), 'binary'));
    assert.deepEqual(decryptedByForge, plain, `C->S 字节不匹配 (len=${len})`);

    // node-forge 加密 -> 合并粘包后任意切片喂入 Cocos 解密
    const cipher = forge.cipher.createCipher('AES-ECB', aesKeyBin);
    cipher.start();
    cipher.update(forge.util.createBuffer(Buffer.from(plain).toString('binary'), 'raw'));
    cipher.finish();
    const s2cFrame = prependVarint32(Uint8Array.from(Buffer.from(cipher.output.getBytes(), 'binary')));
    serverOutChunks.push(s2cFrame);
    expectedFromServer.push(plain);
  }

  // 把 11 个加密帧拼接成一个连续流，再按不规则步长（13 字节）切片喂入，验证粘包与半包
  const merged = Buffer.concat(serverOutChunks.map((u) => Buffer.from(u)));
  const received = [];
  for (let off = 0; off < merged.length; off += 13) {
    const res = codec.feedChunk(Uint8Array.from(merged.subarray(off, Math.min(merged.length, off + 13))));
    received.push(...res.payloads);
  }
  assert.equal(received.length, expectedFromServer.length);
  for (let i = 0; i < received.length; i++) {
    assert.deepEqual(received[i], expectedFromServer[i], `S->C 第 ${i} 帧字节不匹配`);
  }
  console.log('[OK] 1/4 CryptClientCodec 与 node-forge 双向 RSA-1024 + AES-128-ECB/PKCS7 + varint32 交叉校验通过');
}

// ==================== 2. protobufjs 静态 TS ESM 全量消息 + int64 闭环校验 ====================
async function verifyProtobuf() {
  const rawProtoMod = transpileAndRunCjs(
    path.join(COCOS_ROOT, 'assets', 'scripts', 'proto', 'game_proto_raw.ts'),
  );
  const { proto } = rawProtoMod;

  // 验证 AccountLoginReq 包装进 ClientMsg
  const loginBody = proto.AccountLoginReq.encode(
    proto.AccountLoginReq.create({
      loginType: proto.LoginType.LoginDebug,
      loginName: '棋客_Cocos测试',
      token: '',
    }),
  ).finish();
  const packetBytes = proto.ClientMsg.encode(
    proto.ClientMsg.create({
      msgId: proto.MsgId.MsgAccountLoginReq,
      body: loginBody,
    }),
  ).finish();
  const decodedMsg = proto.ClientMsg.decode(packetBytes);
  assert.equal(decodedMsg.msgId, proto.MsgId.MsgAccountLoginReq);
  const decodedLogin = proto.AccountLoginReq.decode(decodedMsg.body);
  assert.equal(decodedLogin.loginName, '棋客_Cocos测试');

  // 验证 int64 大整数与 225 格棋盘快照不丢精度
  const bigRoomId = 9007199254740001; // > 2^52, safe JS integer
  const board = new Array(225).fill(0);
  board[7 * 15 + 7] = proto.GomokuPieceColor.GomokuPieceBlack;
  board[7 * 15 + 8] = proto.GomokuPieceColor.GomokuPieceWhite;
  const snapBytes = proto.GomokuRoomSnapshotPush.encode(
    proto.GomokuRoomSnapshotPush.create({
      roomId: bigRoomId,
      board,
      currentTurn: proto.GomokuPieceColor.GomokuPieceBlack,
      totalSteps: 2,
      finished: false,
      pendingDrawOfferBy: 0,
    }),
  ).finish();
  const snap = proto.GomokuRoomSnapshotPush.decode(snapBytes);
  assert.equal(Number(snap.roomId.toString()), bigRoomId, 'int64 roomId 编解码精度丢失');
  assert.equal(snap.board.length, 225);
  assert.equal(snap.board[7 * 15 + 7], proto.GomokuPieceColor.GomokuPieceBlack);
  assert.equal(snap.board[7 * 15 + 8], proto.GomokuPieceColor.GomokuPieceWhite);

  console.log('[OK] 2/4 protobufjs 静态 ESM 模块 + Long(int64) 全量消息编解码校验通过');
}

// ==================== 3. Luban 4.11 Tables 与 JSON 配置加载校验 ====================
async function verifyLubanConfig() {
  const schemaMod = transpileAndRunCjs(
    path.join(COCOS_ROOT, 'assets', 'scripts', 'config', 'gen', 'schema.ts'),
  );
  const cfgDir = path.join(COCOS_ROOT, 'assets', 'resources', 'config');
  const jsonMap = new Map();
  for (const file of fs.readdirSync(cfgDir)) {
    if (file.endsWith('.json')) {
      const name = path.basename(file, '.json').toLowerCase();
      jsonMap.set(name, JSON.parse(fs.readFileSync(path.join(cfgDir, file), 'utf8')));
    }
  }
  const tables = new schemaMod.Tables((file) => {
    const data = jsonMap.get(file.toLowerCase());
    assert.ok(data !== undefined, `缺少 Luban JSON 配置: ${file}`);
    return data;
  });

  const g = tables.TbGlobalConfig.getData();
  assert.equal(g.boardSize, 15);
  assert.ok(g.matchEntryFee > 0);
  assert.ok(g.replayRetentionHours > 0);
  assert.ok(g.chatHistoryLimit > 0);
  assert.ok(g.chatMaxContentLen > 0);
  assert.ok(g.defaultSectorName.length > 0);
  assert.ok(tables.TbRankConfig.getDataList().length >= 2);
  assert.ok(tables.TbShopConfig.getDataList().length >= 1);

  console.log(
    `[OK] 3/4 Luban 配置表加载校验通过 (boardSize=${g.boardSize}, entryFee=${g.matchEntryFee}, shops=${tables.TbShopConfig.getDataList().length}, ranks=${tables.TbRankConfig.getDataList().length})`,
  );
}

// ==================== 4. 资产完整性 + Prefab 零自定义脚本 + UINodePathConst 逐路径核验 ====================
async function verifyAssetsAndPaths() {
  const nodePathMod = transpileAndRunCjs(
    path.join(COCOS_ROOT, 'assets', 'scripts', 'constant', 'UINodePathConst.ts'),
  );
  const UINodePathConst = nodePathMod.UINodePathConst;

  // 收集已注册的 UI SpriteFrame UUID
  const uiDir = path.join(COCOS_ROOT, 'assets', 'resources', 'ui');
  const validSpriteUuids = new Set();
  for (const file of fs.readdirSync(uiDir)) {
    if (file.endsWith('.png.meta')) {
      const meta = JSON.parse(fs.readFileSync(path.join(uiDir, file), 'utf8'));
      validSpriteUuids.add(`${meta.uuid}@f9941`);
    }
  }

  const prefabToPathGroup = {
    LoginUI: UINodePathConst.Login,
    LobbyUI: UINodePathConst.Lobby,
    GomokuRoomUI: UINodePathConst.GomokuRoom,
    DrawOfferModalUI: UINodePathConst.DrawOfferModal,
    GameOverModalUI: UINodePathConst.GameOverModal,
    ShopModalUI: UINodePathConst.ShopModal,
    RankModalUI: UINodePathConst.RankModal,
    ReplayModalUI: UINodePathConst.ReplayModal,
    ToastUI: UINodePathConst.Toast,
    WaitingUI: UINodePathConst.Waiting,
  };

  const prefabsDir = path.join(COCOS_ROOT, 'assets', 'resources', 'prefabs');

  for (const [prefabName, pathMap] of Object.entries(prefabToPathGroup)) {
    const filePath = path.join(prefabsDir, `${prefabName}.prefab`);
    assert.ok(fs.existsSync(filePath), `缺少预制体: ${filePath}`);
    assert.ok(fs.existsSync(`${filePath}.meta`), `缺少预制体 meta: ${filePath}.meta`);

    const objs = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.ok(Array.isArray(objs) && objs.length > 2);
    assert.equal(objs[0].__type__, 'cc.Prefab');

    // 扫描所有对象：严格禁止出现任何非 cc.* 的自定义脚本组件！
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (o && typeof o.__type__ === 'string') {
        assert.ok(
          o.__type__.startsWith('cc.'),
          `[违规] Prefab ${prefabName}.prefab[${i}] 挂载了非内置组件/脚本: ${o.__type__}`,
        );
      }
      // 校验所有 __id__ 与 __uuid__ 引用合法性
      const checkRefs = (val) => {
        if (!val || typeof val !== 'object') return;
        if (typeof val.__id__ === 'number') {
          assert.ok(
            val.__id__ >= 0 && val.__id__ < objs.length,
            `${prefabName}.prefab[${i}] 存在越界 __id__: ${val.__id__}`,
          );
        }
        if (typeof val.__uuid__ === 'string' && val.__uuid__.endsWith('@f9941')) {
          assert.ok(
            validSpriteUuids.has(val.__uuid__),
            `${prefabName}.prefab[${i}] 引用了未知 SpriteFrame UUID: ${val.__uuid__}`,
          );
        }
        for (const v of Object.values(val)) {
          checkRefs(v);
        }
      };
      checkRefs(o);
    }

    // 校验 UINodePathConst 中声明的每一条语义路径都能在 Prefab 节点树中精准找到
    const rootId = objs[0].data.__id__;
    const findByPath = (relPath) => {
      const segs = relPath.split('/');
      let curr = objs[rootId];
      for (const seg of segs) {
        const nextRef = (curr._children || []).find((c) => objs[c.__id__]._name === seg);
        if (!nextRef) return null;
        curr = objs[nextRef.__id__];
      }
      return curr;
    };

    for (const [key, relPath] of Object.entries(pathMap)) {
      const found = findByPath(relPath);
      assert.ok(found, `[路径缺失] ${prefabName}.prefab 找不到 ${key} -> "${relPath}"`);
    }
  }

  // 校验 Boot.scene 与 settings/v2/packages/scene.json UUID 一致
  const bootScene = JSON.parse(
    fs.readFileSync(path.join(COCOS_ROOT, 'assets', 'scenes', 'Boot.scene'), 'utf8'),
  );
  const bootMeta = JSON.parse(
    fs.readFileSync(path.join(COCOS_ROOT, 'assets', 'scenes', 'Boot.scene.meta'), 'utf8'),
  );
  const sceneSetting = JSON.parse(
    fs.readFileSync(path.join(COCOS_ROOT, 'settings', 'v2', 'packages', 'scene.json'), 'utf8'),
  );
  assert.equal(bootScene[0].__type__, 'cc.SceneAsset');
  assert.equal(sceneSetting['current-scene'], bootMeta.uuid);

  console.log('[OK] 4/4 Boot.scene、10 个零自定义脚本 Prefab 及 UINodePathConst 全部路径闭环校验通过');
}

async function main() {
  await verifyCryptoCrossCheck();
  await verifyProtobuf();
  await verifyLubanConfig();
  await verifyAssetsAndPaths();
  console.log('\n[PASS] client_cocos 全部 4 项自动化门禁验收通过！');
}

main().catch((err) => {
  console.error('\n[FAIL] 自动化门禁验收失败:', err);
  process.exit(1);
});
