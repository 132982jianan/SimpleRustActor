import fs from 'node:fs';
import path from 'node:path';

/**
 * 修补 pbjs (-t static-module -w es6) 生成的 game_proto.js：
 * 1. 兼容 Cocos Creator 3.8.8 SystemJS/Rollup 与 Node ESM 对 CJS 包（protobufjs/minimal.js、long）的 default/namespace 导入差异；
 * 2. 在协议根命名空间初始化前自动注册 protobuf.util.Long 并调用 protobuf.configure()，确保 int64 字段不丢精度；
 * 3. 为 game_proto.d.ts 补充文件头说明并确保类型检查通过。
 */
const [, , jsPathArg, dtsPathArg] = process.argv;

if (!jsPathArg) {
  console.error('[patch_proto_esm] 缺少 game_proto.js 路径参数');
  process.exit(1);
}

const jsPath = path.resolve(jsPathArg);
let jsContent = fs.readFileSync(jsPath, 'utf8');

const targetImport = 'import * as $protobuf from "protobufjs/minimal";';
const replacementHeader = `import $protobufDefault from "protobufjs/minimal.js";
import * as $protobufStar from "protobufjs/minimal.js";
import $LongDefault from "long";
import * as $LongStar from "long";

const $protobuf = ($protobufDefault && $protobufDefault.Reader)
    ? $protobufDefault
    : (($protobufStar && $protobufStar.default && $protobufStar.default.Reader)
        ? $protobufStar.default
        : $protobufStar);

const $Long = ($LongDefault && $LongDefault.fromBits)
    ? $LongDefault
    : (($LongStar && $LongStar.default && $LongStar.default.fromBits)
        ? $LongStar.default
        : $LongStar);

if ($protobuf && $protobuf.util && $Long) {
    $protobuf.util.Long = $Long;
    if (typeof $protobuf.configure === "function") {
        $protobuf.configure();
    }
}`;

if (!jsContent.includes(targetImport)) {
  if (!jsContent.includes('protobufjs/minimal.js')) {
    console.error('[patch_proto_esm] 未在 game_proto.js 中找到预期的 protobufjs/minimal 导入语句');
    process.exit(1);
  }
} else {
  jsContent = jsContent.replace(targetImport, replacementHeader);
  fs.writeFileSync(jsPath, jsContent, 'utf8');
}

if (dtsPathArg) {
  const dtsPath = path.resolve(dtsPathArg);
  if (fs.existsSync(dtsPath)) {
    const dtsContent = fs.readFileSync(dtsPath, 'utf8');
    const normalized = dtsContent.replace(
      'import * as $protobuf from "protobufjs";',
      'import type * as $protobuf from "protobufjs";',
    );
    fs.writeFileSync(dtsPath, normalized, 'utf8');
  }
}

console.log(`[patch_proto_esm] Cocos 3.8.8 ESM 兼容修补完成: ${jsPath}`);
