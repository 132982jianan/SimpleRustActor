import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const PROJECT_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const ASSETS_DIR = path.join(PROJECT_ROOT, 'assets');
const UI_SPRITES_DIR = path.join(ASSETS_DIR, 'resources', 'ui');
const PREFABS_DIR = path.join(ASSETS_DIR, 'resources', 'prefabs');
const SCENES_DIR = path.join(ASSETS_DIR, 'scenes');
const SCRIPTS_DIR = path.join(ASSETS_DIR, 'scripts');

// ==================== 确定性 UUID 与 Cocos 3.8.8 编码工具 ====================

const BASE64_KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';

function deterministicUuid(seed) {
  const hash = crypto.createHash('sha256').update(`sra-cocos-388:${seed}`).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

function compressUuid23(fullUuid) {
  const hex = fullUuid.replace(/-/g, '');
  let out = hex.slice(0, 5);
  for (let i = 5; i < 32; i += 3) {
    const h1 = parseInt(hex[i], 16);
    const h2 = parseInt(hex[i + 1], 16);
    const h3 = parseInt(hex[i + 2], 16);
    out += BASE64_KEYS[(h1 << 2) | (h2 >> 2)];
    out += BASE64_KEYS[((h2 & 3) << 4) | h3];
  }
  return out;
}

function makeFileId(seed) {
  return compressUuid23(deterministicUuid(seed)).slice(0, 22);
}

const FIXED_UUIDS = {
  BootScene: '8b1c4a90-2e6f-4d7a-9c31-000000000001',
  GameAppScript: '8b1c4a90-2e6f-4d7a-9c31-000000000002',
  WhiteSquare: '8b1c4a90-2e6f-4d7a-9c31-000000000101',
  RoundedRect12: '8b1c4a90-2e6f-4d7a-9c31-000000000102',
  RoundedPill: '8b1c4a90-2e6f-4d7a-9c31-000000000103',
  StoneBlack: '8b1c4a90-2e6f-4d7a-9c31-000000000104',
  StoneWhite: '8b1c4a90-2e6f-4d7a-9c31-000000000105',
  LastMoveDot: '8b1c4a90-2e6f-4d7a-9c31-000000000106',
  GobanBoard15: '8b1c4a90-2e6f-4d7a-9c31-000000000107',
};

const SPRITE_FRAMES = {
  WhiteSquare: `${FIXED_UUIDS.WhiteSquare}@f9941`,
  RoundedRect12: `${FIXED_UUIDS.RoundedRect12}@f9941`,
  RoundedPill: `${FIXED_UUIDS.RoundedPill}@f9941`,
  StoneBlack: `${FIXED_UUIDS.StoneBlack}@f9941`,
  StoneWhite: `${FIXED_UUIDS.StoneWhite}@f9941`,
  LastMoveDot: `${FIXED_UUIDS.LastMoveDot}@f9941`,
  GobanBoard15: `${FIXED_UUIDS.GobanBoard15}@f9941`,
};

// 与 assets/scripts/constant/ThemeColorConst.ts 保持一致
const COLORS = {
  BgDeepSlate: '#0F172A',
  BgSlateDark: '#1E293B',
  BgSlateCard: '#1B273A',
  BgSlateHover: '#28364F',
  BgInput: '#0F172A',
  BgBorder: '#334155',
  AccentGold: '#F59E0B',
  AccentGoldLight: '#FBBF24',
  AccentJade: '#34D399',
  AccentJadeDark: '#059669',
  AccentBlue: '#38BDF8',
  DangerRed: '#EF4444',
  DangerRedDark: '#DC2626',
  DangerRedLight: '#F87171',
  TextPrimary: '#F1F5F9',
  TextSecondary: '#CBD5E1',
  TextMuted: '#94A3B8',
  TextDarkOnGold: '#111827',
  BoardWood: '#E5B974',
  BoardGrid: '#5B3B14',
  BoardStar: '#4B2F0E',
  ToastInfoBg: '#1E3A5F',
};

function ccColor(hex, a = 255) {
  const clean = hex.replace('#', '');
  return {
    __type__: 'cc.Color',
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
    a,
  };
}

// ==================== 纯 Node RGBA PNG 编码器 ====================

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePngRgba(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter None
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function setPixel(buf, width, height, x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= width || y >= height) return;
  const idx = (y * width + x) * 4;
  buf[idx] = Math.max(0, Math.min(255, Math.round(r)));
  buf[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
  buf[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
  buf[idx + 3] = Math.max(0, Math.min(255, Math.round(a)));
}

function blendPixel(buf, width, height, x, y, r, g, b, alphaNorm) {
  if (x < 0 || y < 0 || x >= width || y >= height || alphaNorm <= 0) return;
  const a = Math.min(1, alphaNorm);
  const idx = (y * width + x) * 4;
  const inv = 1 - a;
  buf[idx] = Math.round(buf[idx] * inv + r * a);
  buf[idx + 1] = Math.round(buf[idx + 1] * inv + g * a);
  buf[idx + 2] = Math.round(buf[idx + 2] * inv + b * a);
  buf[idx + 3] = Math.min(255, Math.round(buf[idx + 3] + (255 - buf[idx + 3]) * a));
}

function makeRoundedRectPng(width, height, radius) {
  const buf = Buffer.alloc(width * height * 4);
  const hx = width / 2;
  const hy = height / 2;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = Math.abs(x + 0.5 - hx) - (hx - radius);
      const py = Math.abs(y + 0.5 - hy) - (hy - radius);
      const dist = Math.hypot(Math.max(px, 0), Math.max(py, 0)) + Math.min(Math.max(px, py), 0) - radius;
      const alpha = Math.max(0, Math.min(1, 0.5 - dist));
      setPixel(buf, width, height, x, y, 255, 255, 255, alpha * 255);
    }
  }
  return encodePngRgba(width, height, buf);
}

function makeStonePng(size, isBlack) {
  const buf = Buffer.alloc(size * size * 4);
  const c = size / 2;
  const rOuter = size * 0.44;
  const lightX = c - size * 0.14;
  const lightY = c - size * 0.14;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - c;
      const dy = y + 0.5 - c;
      const dist = Math.hypot(dx, dy);
      const cov = Math.max(0, Math.min(1, rOuter + 0.6 - dist));
      if (cov <= 0) continue;

      const lightDist = Math.hypot(x + 0.5 - lightX, y + 0.5 - lightY) / (rOuter * 1.4);
      const sheen = Math.max(0, 1 - lightDist);
      if (isBlack) {
        const base = 22 + Math.pow(sheen, 2.2) * 78;
        const rim = dist > rOuter - 2 ? 0.85 : 1;
        setPixel(buf, size, size, x, y, base * rim, base * rim, (base + 6) * rim, cov * 255);
      } else {
        const shade = 216 + Math.pow(sheen, 1.3) * 39;
        const border = dist > rOuter - 2.2;
        if (border) {
          setPixel(buf, size, size, x, y, 148, 163, 184, cov * 255);
        } else {
          setPixel(buf, size, size, x, y, shade, shade, Math.min(255, shade + 2), cov * 255);
        }
      }
    }
  }
  return encodePngRgba(size, size, buf);
}

function makeLastMoveDotPng(size) {
  const buf = Buffer.alloc(size * size * 4);
  const c = size / 2;
  const rOuter = size * 0.44;
  const rInner = size * 0.30;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dist = Math.hypot(x + 0.5 - c, y + 0.5 - c);
      const cov = Math.max(0, Math.min(1, rOuter + 0.6 - dist));
      if (cov <= 0) continue;
      if (dist <= rInner) {
        setPixel(buf, size, size, x, y, 239, 68, 68, cov * 255);
      } else {
        setPixel(buf, size, size, x, y, 255, 255, 255, cov * 255);
      }
    }
  }
  return encodePngRgba(size, size, buf);
}

function makeGobanBoardPng(size = 1120, boardSize = 15) {
  const buf = Buffer.alloc(size * size * 4);
  const scale = size / 560;
  const pad = Math.round(size * 0.05);
  const span = size - pad * 2;
  const rimPx = Math.max(4, Math.round(6 * scale));

  // 柔和明亮木纹底色 (#E7BC77)
  for (let y = 0; y < size; y++) {
    const wave = Math.sin((y / scale) * 0.14) * 3.0 + Math.sin((y / scale) * 0.047) * 4.0;
    for (let x = 0; x < size; x++) {
      const grain = Math.sin(((x + y * 0.3) / scale) * 0.03) * 1.8;
      const borderShade = (x < rimPx || y < rimPx || x >= size - rimPx || y >= size - rimPx) ? -26 : 0;
      const r = 231 + wave + grain + borderShade;
      const g = 188 + wave * 0.8 + grain + borderShade;
      const b = 119 + wave * 0.5 + grain + borderShade;
      setPixel(buf, size, size, x, y, r, g, b, 255);
    }
  }

  // 15×15 高清网格线 (#4A2E0E)
  const step = span / (boardSize - 1);
  for (let i = 0; i < boardSize; i++) {
    const pos = Math.round(pad + i * step);
    const isEdge = i === 0 || i === boardSize - 1;
    const halfThick = isEdge ? Math.max(1, Math.round(1.5 * scale)) : Math.max(0, Math.round(0.75 * scale));
    for (let t = -halfThick; t <= halfThick; t++) {
      for (let x = pad; x <= pad + span; x++) {
        blendPixel(buf, size, size, x, pos + t, 68, 42, 12, isEdge ? 0.98 : 0.86);
      }
      for (let y = pad; y <= pad + span; y++) {
        blendPixel(buf, size, size, pos + t, y, 68, 42, 12, isEdge ? 0.98 : 0.86);
      }
    }
  }

  // 5 星位：(3,3)(11,3)(7,7)(3,11)(11,11)
  const stars = [[3, 3], [11, 3], [7, 7], [3, 11], [11, 11]];
  const starR = 4.8 * scale;
  for (const [sx, sy] of stars) {
    const cx = pad + sx * step;
    const cy = pad + sy * step;
    for (let y = Math.floor(cy - starR - 1); y <= Math.ceil(cy + starR + 1); y++) {
      for (let x = Math.floor(cx - starR - 1); x <= Math.ceil(cx + starR + 1); x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        const cov = Math.max(0, Math.min(1, starR + 0.6 - d));
        blendPixel(buf, size, size, x, y, 56, 34, 10, cov);
      }
    }
  }

  return encodePngRgba(size, size, buf);
}

function makeSpriteMeta(
  name,
  uuid,
  width,
  height,
  border = { top: 0, bottom: 0, left: 0, right: 0 },
  mipmap = false,
) {
  const hw = width / 2;
  const hh = height / 2;
  const mipFilter = mipmap ? 'linear' : 'none';
  return {
    ver: '1.0.27',
    importer: 'image',
    imported: true,
    uuid,
    files: ['.json', '.png'],
    subMetas: {
      '6c48a': {
        ver: '1.0.22',
        importer: 'texture',
        uuid: `${uuid}@6c48a`,
        imported: true,
        files: ['.json'],
        subMetas: {},
        userData: {
          wrapModeS: 'clamp-to-edge',
          wrapModeT: 'clamp-to-edge',
          minfilter: 'linear',
          magfilter: 'linear',
          mipfilter: mipFilter,
          premultiplyAlpha: false,
          anisotropy: mipmap ? 4 : 0,
          isUuid: true,
          imageUuidOrDatabaseUri: uuid,
          visible: false,
        },
        displayName: name,
        id: '6c48a',
        name: 'texture',
      },
      f9941: {
        ver: '1.0.12',
        importer: 'sprite-frame',
        uuid: `${uuid}@f9941`,
        imported: true,
        files: ['.json'],
        subMetas: {},
        userData: {
          wrapModeS: 'clamp-to-edge',
          wrapModeT: 'clamp-to-edge',
          minfilter: 'linear',
          magfilter: 'linear',
          premultiplyAlpha: false,
          generateMipmap: mipmap,
          anisotropy: mipmap ? 4 : 1,
          trimType: 'none',
          trimThreshold: 1,
          rotated: false,
          offsetX: 0,
          offsetY: 0,
          trimX: 0,
          trimY: 0,
          width,
          height,
          rawWidth: width,
          rawHeight: height,
          borderTop: border.top,
          borderBottom: border.bottom,
          borderLeft: border.left,
          borderRight: border.right,
          isUuid: true,
          imageUuidOrDatabaseUri: `${uuid}@6c48a`,
          atlasUuid: '',
          mipfilter: mipFilter,
          packable: !mipmap,
          vertices: {
            rawPosition: [-hw, -hh, 0, hw, -hh, 0, -hw, hh, 0, hw, hh, 0],
            indexes: [0, 1, 2, 2, 1, 3],
            uv: [0, height, width, height, 0, 0, width, 0],
            nuv: [0, 0, 1, 0, 0, 1, 1, 1],
            minPos: [-hw, -hh, 0],
            maxPos: [hw, hh, 0],
          },
          pixelsToUnit: 100,
          pivotX: 0.5,
          pivotY: 0.5,
          meshType: 0,
        },
        displayName: name,
        id: 'f9941',
        name: 'spriteFrame',
      },
    },
    userData: {
      type: 'sprite-frame',
      redirect: `${uuid}@6c48a`,
      hasAlpha: true,
      fixAlphaTransparencyArtifacts: false,
    },
  };
}

// ==================== Cocos 3.8.8 Prefab 构建器（严格零自定义脚本） ====================

class PrefabBuilder {
  constructor(prefabName) {
    this.prefabName = prefabName;
    this.seq = 0;
    this.objects = [
      {
        __type__: 'cc.Prefab',
        _name: prefabName,
        _objFlags: 0,
        _native: '',
        data: { __id__: 1 },
        optimizationPolicy: 0,
        asyncLoadAssets: false,
        persistent: false,
      },
    ];
    this.rootNodeId = this.createNode(null, prefabName, {
      w: 1280,
      h: 720,
      widgetStretch: true,
    });
  }

  pushObj(obj) {
    const id = this.objects.length;
    this.objects.push(obj);
    return id;
  }

  compPrefabInfo(tag) {
    return {
      __id__: this.pushObj({
        __type__: 'cc.CompPrefabInfo',
        fileId: makeFileId(`${this.prefabName}:comp:${++this.seq}:${tag}`),
      }),
    };
  }

  createNode(parentId, name, opts = {}) {
    const nodeObj = {
      __type__: 'cc.Node',
      _name: name,
      _objFlags: 0,
      _parent: parentId === null ? null : { __id__: parentId },
      _children: [],
      _active: opts.active !== undefined ? opts.active : true,
      _components: [],
      _prefab: null,
      _lpos: { __type__: 'cc.Vec3', x: opts.x ?? 0, y: opts.y ?? 0, z: 0 },
      _lrot: { __type__: 'cc.Quat', x: 0, y: 0, z: 0, w: 1 },
      _lscale: { __type__: 'cc.Vec3', x: 1, y: 1, z: 1 },
      _layer: 33554432,
      _euler: { __type__: 'cc.Vec3', x: 0, y: 0, z: 0 },
      _id: '',
    };
    const nodeId = this.pushObj(nodeObj);

    if (parentId !== null) {
      this.objects[parentId]._children.push({ __id__: nodeId });
    }

    const prefabInfoId = this.pushObj({
      __type__: 'cc.PrefabInfo',
      root: { __id__: 1 },
      asset: { __id__: 0 },
      fileId: makeFileId(`${this.prefabName}:node:${++this.seq}:${name}`),
    });
    nodeObj._prefab = { __id__: prefabInfoId };

    this.addUITransform(nodeId, opts.w ?? 100, opts.h ?? 40, opts.ax ?? 0.5, opts.ay ?? 0.5);

    if (opts.widgetStretch) {
      this.addWidgetStretch(nodeId, opts.widgetPadding ?? 0);
    }
    if (opts.blockInput) {
      this.addBlockInput(nodeId);
    }
    if (opts.opacity !== undefined) {
      this.addUIOpacity(nodeId, opts.opacity);
    }

    return nodeId;
  }

  addComponent(nodeId, compObj) {
    const compId = this.pushObj(compObj);
    this.objects[nodeId]._components.push({ __id__: compId });
    return compId;
  }

  addUITransform(nodeId, w, h, ax = 0.5, ay = 0.5) {
    return this.addComponent(nodeId, {
      __type__: 'cc.UITransform',
      _name: '',
      _objFlags: 0,
      node: { __id__: nodeId },
      _enabled: true,
      __prefab: this.compPrefabInfo('UITransform'),
      _contentSize: { __type__: 'cc.Size', width: w, height: h },
      _anchorPoint: { __type__: 'cc.Vec2', x: ax, y: ay },
      _id: '',
    });
  }

  addWidgetStretch(nodeId, pad = 0) {
    return this.addComponent(nodeId, {
      __type__: 'cc.Widget',
      _name: '',
      _objFlags: 0,
      node: { __id__: nodeId },
      _enabled: true,
      __prefab: this.compPrefabInfo('Widget'),
      _alignFlags: 45,
      _target: null,
      _left: pad,
      _right: pad,
      _top: pad,
      _bottom: pad,
      _horizontalCenter: 0,
      _verticalCenter: 0,
      _isAbsLeft: true,
      _isAbsRight: true,
      _isAbsTop: true,
      _isAbsBottom: true,
      _isAbsHorizontalCenter: true,
      _isAbsVerticalCenter: true,
      _originalWidth: 0,
      _originalHeight: 0,
      _alignMode: 2,
      _lockFlags: 0,
      _id: '',
    });
  }

  addBlockInput(nodeId) {
    return this.addComponent(nodeId, {
      __type__: 'cc.BlockInputEvents',
      _name: '',
      _objFlags: 0,
      node: { __id__: nodeId },
      _enabled: true,
      __prefab: this.compPrefabInfo('BlockInputEvents'),
      _id: '',
    });
  }

  addUIOpacity(nodeId, opacity = 255) {
    return this.addComponent(nodeId, {
      __type__: 'cc.UIOpacity',
      _name: '',
      _objFlags: 0,
      node: { __id__: nodeId },
      _enabled: true,
      __prefab: this.compPrefabInfo('UIOpacity'),
      _opacity: opacity,
      _id: '',
    });
  }

  addSprite(nodeId, spriteUuid, colorHex, alpha = 255, type = 1) {
    return this.addComponent(nodeId, {
      __type__: 'cc.Sprite',
      _name: '',
      _objFlags: 0,
      node: { __id__: nodeId },
      _enabled: true,
      __prefab: this.compPrefabInfo('Sprite'),
      _visFlags: 0,
      _customMaterial: null,
      _srcBlendFactor: 2,
      _dstBlendFactor: 4,
      _color: ccColor(colorHex, alpha),
      _spriteFrame: spriteUuid ? { __uuid__: spriteUuid } : null,
      _type: type, // 0=SIMPLE, 1=SLICED
      _fillType: 0,
      _sizeMode: 0, // CUSTOM
      _fillCenter: { __type__: 'cc.Vec2', x: 0, y: 0 },
      _fillStart: 0,
      _fillRange: 0,
      _isTrimmedMode: true,
      _useGrayscale: false,
      _atlas: null,
      _id: '',
    });
  }

  addLabel(nodeId, text, opts = {}) {
    const fontSize = opts.fontSize ?? 18;
    const lineHeight = opts.lineHeight ?? Math.round(fontSize * 1.35);
    return this.addComponent(nodeId, {
      __type__: 'cc.Label',
      _name: '',
      _objFlags: 0,
      node: { __id__: nodeId },
      _enabled: true,
      __prefab: this.compPrefabInfo('Label'),
      _visFlags: 0,
      _customMaterial: null,
      _srcBlendFactor: 2,
      _dstBlendFactor: 4,
      _color: ccColor(opts.color ?? COLORS.TextPrimary, opts.alpha ?? 255),
      _string: text,
      _horizontalAlign: opts.hAlign ?? 1, // 0=LEFT, 1=CENTER, 2=RIGHT
      _verticalAlign: opts.vAlign ?? 1, // 0=TOP, 1=CENTER, 2=BOTTOM
      _actualFontSize: fontSize,
      _fontSize: fontSize,
      _fontFamily: 'Microsoft YaHei',
      _lineHeight: lineHeight,
      _overflow: opts.overflow ?? 1, // 0=NONE, 1=CLAMP, 2=SHRINK, 3=RESIZE_HEIGHT
      _enableWrapText: opts.wrap ?? false,
      _font: null,
      _isSystemFontUsed: true,
      _isItalic: false,
      _isBold: opts.bold ?? false,
      _isUnderline: false,
      _underlineHeight: 2,
      _cacheMode: 0,
      _id: '',
    });
  }

  addButtonComp(nodeId) {
    return this.addComponent(nodeId, {
      __type__: 'cc.Button',
      _name: '',
      _objFlags: 0,
      node: { __id__: nodeId },
      _enabled: true,
      __prefab: this.compPrefabInfo('Button'),
      clickEvents: [],
      _interactable: true,
      _transition: 3, // SCALE
      _normalColor: ccColor('#FFFFFF', 255),
      _hoverColor: ccColor('#F1F5F9', 255),
      _pressedColor: ccColor('#CBD5E1', 255),
      _disabledColor: ccColor('#64748B', 255),
      _normalSprite: null,
      _hoverSprite: null,
      _pressedSprite: null,
      _disabledSprite: null,
      _duration: 0.08,
      _zoomScale: 0.96,
      _target: { __id__: nodeId },
      _id: '',
    });
  }

  addLayout(nodeId, opts = {}) {
    return this.addComponent(nodeId, {
      __type__: 'cc.Layout',
      _name: '',
      _objFlags: 0,
      node: { __id__: nodeId },
      _enabled: true,
      __prefab: this.compPrefabInfo('Layout'),
      _resizeMode: opts.resizeMode ?? 1, // 1=CONTAINER
      _cellSize: { __type__: 'cc.Size', width: opts.cellW ?? 40, height: opts.cellH ?? 40 },
      _startAxis: 0,
      _paddingLeft: opts.padL ?? 0,
      _paddingRight: opts.padR ?? 0,
      _paddingTop: opts.padT ?? 0,
      _paddingBottom: opts.padB ?? 0,
      _spacingX: opts.spacingX ?? 0,
      _spacingY: opts.spacingY ?? 8,
      _verticalDirection: 1, // TOP_TO_BOTTOM
      _horizontalDirection: 0, // LEFT_TO_RIGHT
      _affectedByScale: false,
      _layoutType: opts.layoutType ?? 2, // 1=HORIZONTAL, 2=VERTICAL, 3=GRID
      _id: '',
    });
  }

  addPanel(parentId, name, opts) {
    const id = this.createNode(parentId, name, opts);
    this.addSprite(
      id,
      opts.sprite ?? SPRITE_FRAMES.RoundedRect12,
      opts.color ?? COLORS.BgSlateCard,
      opts.alpha ?? 242,
      opts.spriteType ?? 1,
    );
    return id;
  }

  addLabelNode(parentId, name, text, opts = {}) {
    const id = this.createNode(parentId, name, opts);
    this.addLabel(id, text, opts);
    return id;
  }

  addButton(parentId, name, text, opts = {}) {
    const id = this.addPanel(parentId, name, {
      ...opts,
      sprite: opts.sprite ?? SPRITE_FRAMES.RoundedRect12,
      color: opts.bgColor ?? COLORS.AccentGold,
      alpha: opts.alpha ?? 255,
    });
    this.addButtonComp(id);
    this.addLabelNode(id, 'Label', text, {
      w: (opts.w ?? 140) - 14,
      h: opts.h ?? 42,
      fontSize: opts.fontSize ?? 17,
      lineHeight: opts.h ?? 42,
      color: opts.textColor ?? COLORS.TextDarkOnGold,
      bold: opts.bold !== undefined ? opts.bold : true,
      hAlign: 1,
      vAlign: 1,
      overflow: 2, // SHRINK
    });
    return id;
  }

  addEditBox(parentId, name, placeholder, opts = {}) {
    const w = opts.w ?? 360;
    const h = opts.h ?? 44;
    const fontSize = opts.fontSize ?? 17;
    const id = this.createNode(parentId, name, { ...opts, w, h });
    this.addSprite(id, SPRITE_FRAMES.RoundedRect12, opts.bgColor ?? COLORS.BgInput, 255, 1);

    const textLabelId = this.createNode(id, 'TEXT_LABEL', {
      x: -w / 2 + 12,
      y: h / 2,
      w: w - 24,
      h,
      ax: 0,
      ay: 1,
      active: false,
    });
    const textLabelCompId = this.addLabel(textLabelId, '', {
      fontSize,
      lineHeight: h,
      color: COLORS.TextPrimary,
      hAlign: 0,
      vAlign: 1,
      overflow: 1,
    });

    const phLabelId = this.createNode(id, 'PLACEHOLDER_LABEL', {
      x: -w / 2 + 12,
      y: h / 2,
      w: w - 24,
      h,
      ax: 0,
      ay: 1,
      active: true,
    });
    const phLabelCompId = this.addLabel(phLabelId, placeholder, {
      fontSize,
      lineHeight: h,
      color: COLORS.TextMuted,
      hAlign: 0,
      vAlign: 1,
      overflow: 1,
    });

    this.addComponent(id, {
      __type__: 'cc.EditBox',
      _name: '',
      _objFlags: 0,
      node: { __id__: id },
      _enabled: true,
      __prefab: this.compPrefabInfo('EditBox'),
      editingDidBegan: [],
      textChanged: [],
      editingDidEnded: [],
      editingReturn: [],
      _returnType: 0,
      _useOriginalSize: false,
      _string: '',
      _tabIndex: 0,
      _backgroundImage: { __uuid__: SPRITE_FRAMES.RoundedRect12 },
      _inputFlag: 5, // DEFAULT
      _inputMode: 6, // SINGLE_LINE
      _maxLength: opts.maxLength ?? 64,
      _stayOnTop: false,
      _textLabel: { __id__: textLabelCompId },
      _placeholderLabel: { __id__: phLabelCompId },
      _id: '',
    });

    return id;
  }

  addScrollView(parentId, name, opts = {}) {
    const w = opts.w ?? 300;
    const h = opts.h ?? 360;
    const id = this.createNode(parentId, name, { ...opts, w, h });
    if (opts.bgColor) {
      this.addSprite(id, SPRITE_FRAMES.RoundedRect12, opts.bgColor, opts.bgAlpha ?? 220, 1);
    }

    const viewId = this.createNode(id, 'view', { w: w - 8, h: h - 8 });
    this.addComponent(viewId, {
      __type__: 'cc.Mask',
      _name: '',
      _objFlags: 0,
      node: { __id__: viewId },
      _enabled: true,
      __prefab: this.compPrefabInfo('Mask'),
      _visFlags: 0,
      _customMaterial: null,
      _srcBlendFactor: 2,
      _dstBlendFactor: 4,
      _color: ccColor('#FFFFFF', 255),
      _type: 0, // GRAPHICS_RECT
      _inverted: false,
      _segments: 64,
      _id: '',
    });

    const contentId = this.createNode(viewId, 'content', {
      x: 0,
      y: (h - 8) / 2,
      w: w - 16,
      h: h - 8,
      ax: 0.5,
      ay: 1,
    });
    this.addLayout(contentId, {
      layoutType: opts.layoutType ?? 2, // VERTICAL
      resizeMode: 1, // CONTAINER
      spacingX: opts.spacingX ?? 0,
      spacingY: opts.spacingY ?? 8,
      padT: opts.padT ?? 8,
      padB: opts.padB ?? 8,
      padL: opts.padL ?? 0,
      padR: opts.padR ?? 0,
    });

    this.addComponent(id, {
      __type__: 'cc.ScrollView',
      _name: '',
      _objFlags: 0,
      node: { __id__: id },
      _enabled: true,
      __prefab: this.compPrefabInfo('ScrollView'),
      bounceDuration: 0.2,
      brake: 0.75,
      elastic: true,
      inertia: true,
      horizontal: false,
      vertical: true,
      cancelInnerEvents: true,
      scrollEvents: [],
      _content: { __id__: contentId },
      _horizontalScrollBar: null,
      _verticalScrollBar: null,
      _id: '',
    });

    return { scrollId: id, contentId };
  }

  build() {
    return this.objects;
  }
}

// ==================== 10 个零脚本 Prefab 定义 ====================

function buildLoginUIPrefab() {
  const b = new PrefabBuilder('LoginUI');
  const cover = b.addPanel(b.rootNodeId, 'Cover', {
    w: 1280, h: 720, widgetStretch: true,
    sprite: SPRITE_FRAMES.WhiteSquare, color: COLORS.BgDeepSlate, alpha: 255, spriteType: 0,
  });

  const card = b.addPanel(cover, 'Card', { w: 480, h: 460, x: 0, y: 0, color: COLORS.BgSlateCard, alpha: 245 });

  const badge = b.addPanel(card, 'Badge', {
    w: 168, h: 30, x: 0, y: 184, sprite: SPRITE_FRAMES.RoundedPill, color: COLORS.BgSlateHover, alpha: 255,
  });
  b.addLabelNode(badge, 'Label', '清风棋亭 · 1服', { w: 152, h: 28, fontSize: 14, color: COLORS.AccentGoldLight, bold: true });

  b.addLabelNode(card, 'TitleLabel', '清风棋亭 · 经典五子棋', {
    w: 420, h: 46, x: 0, y: 132, fontSize: 30, color: COLORS.TextPrimary, bold: true,
  });
  b.addLabelNode(card, 'SubTitleLabel', 'Cocos Creator 3.8.8 · protobuf.js · Luban', {
    w: 420, h: 28, x: 0, y: 94, fontSize: 14, color: COLORS.TextMuted,
  });

  b.addLabelNode(card, 'AccountCap', '棋手账号名', {
    w: 380, h: 24, x: 0, y: 48, fontSize: 14, color: COLORS.TextSecondary, hAlign: 0,
  });
  b.addEditBox(card, 'AccountInput', '请输入账号名（默认随机棋客）', {
    w: 380, h: 46, x: 0, y: 10, maxLength: 32,
  });

  b.addLabelNode(card, 'PortalCap', 'Portal 入口地址（留空默认本机 20000）', {
    w: 380, h: 24, x: 0, y: -38, fontSize: 14, color: COLORS.TextSecondary, hAlign: 0,
  });
  b.addEditBox(card, 'PortalInput', 'http://127.0.0.1:20000', {
    w: 380, h: 46, x: 0, y: -76, maxLength: 128,
  });

  b.addButton(card, 'LoginBtn', '进入 1 服棋亭', {
    w: 380, h: 52, x: 0, y: -146, bgColor: COLORS.AccentGold, textColor: COLORS.TextDarkOnGold, fontSize: 19,
  });

  b.addLabelNode(card, 'HintLabel', 'RSA-1024 / AES-128 加密 WebSocket 长连接 · 支持跨服断线重连', {
    w: 420, h: 26, x: 0, y: -196, fontSize: 13, color: COLORS.TextMuted,
  });

  return b.build();
}

function buildLobbyUIPrefab() {
  const b = new PrefabBuilder('LobbyUI');
  const cover = b.addPanel(b.rootNodeId, 'Cover', {
    w: 1280, h: 720, widgetStretch: true,
    sprite: SPRITE_FRAMES.WhiteSquare, color: COLORS.BgDeepSlate, alpha: 255, spriteType: 0,
  });

  // 顶部栏
  const topBar = b.addPanel(cover, 'TopBar', {
    w: 1220, h: 68, x: 0, y: 306, color: COLORS.BgSlateCard, alpha: 245,
  });

  const leftGroup = b.createNode(topBar, 'LeftGroup', { w: 320, h: 56, x: -435, y: 0 });
  b.addLabelNode(leftGroup, 'LogoLabel', '清风棋亭', {
    w: 130, h: 40, x: -90, y: 0, fontSize: 24, color: COLORS.AccentGoldLight, bold: true, hAlign: 0,
  });
  const sectorBadge = b.addPanel(leftGroup, 'SectorBadge', {
    w: 96, h: 30, x: 24, y: 0, sprite: SPRITE_FRAMES.RoundedPill, color: COLORS.BgSlateHover, alpha: 255,
  });
  b.addLabelNode(sectorBadge, 'Label', '1服', { w: 84, h: 28, fontSize: 14, color: COLORS.AccentJade, bold: true });

  b.addLabelNode(topBar, 'ClockLabel', '逻辑时钟：--/--/-- --:--:--', {
    w: 280, h: 36, x: -120, y: 0, fontSize: 15, color: COLORS.TextSecondary, hAlign: 1,
  });

  const rightGroup = b.createNode(topBar, 'RightGroup', { w: 560, h: 56, x: 315, y: 0 });
  b.addLabelNode(rightGroup, 'PlayerNameLabel', '棋手', {
    w: 115, h: 36, x: -215, y: 0, fontSize: 15, color: COLORS.TextPrimary, bold: true, hAlign: 2, overflow: 2,
  });
  b.addLabelNode(rightGroup, 'BeansLabel', '豆 1000', {
    w: 105, h: 36, x: -102, y: 0, fontSize: 15, color: COLORS.AccentGoldLight, bold: true, hAlign: 1,
  });
  b.addLabelNode(rightGroup, 'ScoreLabel', '分 1000', {
    w: 95, h: 36, x: 0, y: 0, fontSize: 15, color: COLORS.AccentJade, bold: true, hAlign: 1,
  });
  b.addLabelNode(rightGroup, 'RecordLabel', '0胜0负0和', {
    w: 108, h: 36, x: 102, y: 0, fontSize: 14, color: COLORS.TextSecondary, hAlign: 1,
  });
  b.addButton(rightGroup, 'LogoutBtn', '退出', {
    w: 84, h: 36, x: 220, y: 0, bgColor: COLORS.BgSlateHover, textColor: COLORS.TextPrimary, fontSize: 14,
  });

  // 中央快速匹配主卡
  const matchCard = b.addPanel(cover, 'MatchCard', {
    w: 960, h: 280, x: 0, y: 84, color: COLORS.BgSlateCard, alpha: 245,
  });
  b.addLabelNode(matchCard, 'TitleLabel', '经典 15×15 五子棋 · 快速匹配', {
    w: 860, h: 44, x: 0, y: 88, fontSize: 30, color: COLORS.TextPrimary, bold: true,
  });
  b.addLabelNode(matchCard, 'DescLabel', '入场 50 豆 · 胜 +10 / 负 -10 积分 · 断线不判负，跨服无感重连', {
    w: 860, h: 32, x: 0, y: 38, fontSize: 16, color: COLORS.TextSecondary,
  });
  b.addLabelNode(matchCard, 'StatusLabel', '点击下方按钮即刻寻找旗鼓相当的对手', {
    w: 820, h: 30, x: 0, y: -8, fontSize: 15, color: COLORS.AccentGoldLight,
  });
  b.addButton(matchCard, 'StartMatchBtn', '开始快速匹配', {
    w: 260, h: 56, x: 0, y: -76, bgColor: COLORS.AccentGold, textColor: COLORS.TextDarkOnGold, fontSize: 20,
  });
  b.addButton(matchCard, 'CancelMatchBtn', '取消匹配（全额退豆）', {
    w: 260, h: 52, x: 0, y: -76, bgColor: COLORS.DangerRedDark, textColor: COLORS.TextPrimary, fontSize: 17, active: false,
  });

  // 底部 3 张功能入口卡
  const featureRow = b.createNode(cover, 'FeatureRow', { w: 960, h: 176, x: 0, y: -190 });

  const shopCard = b.addPanel(featureRow, 'ShopCard', { w: 300, h: 164, x: -330, y: 0, color: COLORS.BgSlateCard, alpha: 245 });
  b.addButtonComp(shopCard);
  b.addLabelNode(shopCard, 'TitleLabel', '棋亭商城', { w: 260, h: 38, x: 0, y: 26, fontSize: 22, color: COLORS.AccentGoldLight, bold: true });
  b.addLabelNode(shopCard, 'SubLabel', '每日免费领 200 豆 · 模拟购豆', { w: 260, h: 48, x: 0, y: -26, fontSize: 15, color: COLORS.TextSecondary, wrap: true });

  const rankCard = b.addPanel(featureRow, 'RankCard', { w: 300, h: 164, x: 0, y: 0, color: COLORS.BgSlateCard, alpha: 245 });
  b.addButtonComp(rankCard);
  b.addLabelNode(rankCard, 'TitleLabel', '双维度排行榜', { w: 260, h: 38, x: 0, y: 26, fontSize: 22, color: COLORS.AccentJade, bold: true });
  b.addLabelNode(rankCard, 'SubLabel', '竞技积分榜 · 欢乐豆富豪榜', { w: 260, h: 48, x: 0, y: -26, fontSize: 15, color: COLORS.TextSecondary, wrap: true });

  const replayCard = b.addPanel(featureRow, 'ReplayCard', { w: 300, h: 164, x: 330, y: 0, color: COLORS.BgSlateCard, alpha: 245 });
  b.addButtonComp(replayCard);
  b.addLabelNode(replayCard, 'TitleLabel', '棋谱回放', { w: 260, h: 38, x: 0, y: 26, fontSize: 22, color: COLORS.AccentBlue, bold: true });
  b.addLabelNode(replayCard, 'SubLabel', '近 72 逻辑小时终局逐手复盘', { w: 260, h: 48, x: 0, y: -26, fontSize: 15, color: COLORS.TextSecondary, wrap: true });

  return b.build();
}

function buildGomokuRoomUIPrefab() {
  const b = new PrefabBuilder('GomokuRoomUI');
  const cover = b.addPanel(b.rootNodeId, 'Cover', {
    w: 1280, h: 720, widgetStretch: true,
    sprite: SPRITE_FRAMES.WhiteSquare, color: COLORS.BgDeepSlate, alpha: 255, spriteType: 0,
  });

  // 顶部操作栏
  const topBar = b.addPanel(cover, 'TopBar', { w: 1240, h: 62, x: 0, y: 314, color: COLORS.BgSlateCard, alpha: 245 });
  b.addLabelNode(topBar, 'RoomTitleLabel', '五子棋对局 · 房间 #0', {
    w: 280, h: 38, x: -460, y: 0, fontSize: 20, color: COLORS.TextPrimary, bold: true, hAlign: 0,
  });

  const turnBadge = b.addPanel(topBar, 'TurnBadge', {
    w: 180, h: 34, x: -165, y: 0, sprite: SPRITE_FRAMES.RoundedPill, color: COLORS.AccentGold, alpha: 255,
  });
  b.addLabelNode(turnBadge, 'Label', '轮到黑棋落子', {
    w: 164, h: 30, fontSize: 15, color: COLORS.TextDarkOnGold, bold: true,
  });

  b.addLabelNode(topBar, 'StepCountLabel', '总手数：0', {
    w: 130, h: 34, x: 20, y: 0, fontSize: 15, color: COLORS.TextSecondary,
  });

  const actionGroup = b.createNode(topBar, 'ActionGroup', { w: 390, h: 46, x: 405, y: 0 });
  b.addButton(actionGroup, 'DrawOfferBtn', '求和', {
    w: 112, h: 38, x: -130, y: 0, bgColor: COLORS.BgSlateHover, textColor: COLORS.AccentGoldLight, fontSize: 15,
  });
  b.addButton(actionGroup, 'ResignBtn', '认输', {
    w: 112, h: 38, x: 0, y: 0, bgColor: COLORS.DangerRedDark, textColor: COLORS.TextPrimary, fontSize: 15,
  });
  b.addButton(actionGroup, 'BackLobbyBtn', '返回大厅', {
    w: 118, h: 38, x: 132, y: 0, bgColor: COLORS.BgSlateHover, textColor: COLORS.TextPrimary, fontSize: 15,
  });

  // 主体区域：左侧座位卡 + 中间 15×15 棋盘 + 右侧房聊
  const body = b.createNode(cover, 'Body', { w: 1240, h: 610, x: 0, y: -34 });

  // 左侧面板
  const leftPanel = b.createNode(body, 'LeftPanel', { w: 260, h: 600, x: -490, y: 0 });

  const blackCard = b.addPanel(leftPanel, 'BlackSeatCard', { w: 256, h: 170, x: 0, y: 195, color: COLORS.BgSlateCard, alpha: 245 });
  b.addPanel(blackCard, 'StoneIcon', { w: 32, h: 32, x: -96, y: 46, sprite: SPRITE_FRAMES.StoneBlack, color: '#FFFFFF', spriteType: 0 });
  b.addLabelNode(blackCard, 'ColorTag', '执黑（先手）', { w: 150, h: 28, x: 8, y: 46, fontSize: 15, color: COLORS.AccentGoldLight, bold: true, hAlign: 0 });
  b.addLabelNode(blackCard, 'NameLabel', '等待入座', { w: 224, h: 32, x: 0, y: 4, fontSize: 19, color: COLORS.TextPrimary, bold: true, hAlign: 0 });
  b.addLabelNode(blackCard, 'MetaLabel', '积分 1000 · 豆 1000', { w: 224, h: 26, x: 0, y: -28, fontSize: 14, color: COLORS.TextSecondary, hAlign: 0 });
  b.addLabelNode(blackCard, 'StatusLabel', '● 在线', { w: 224, h: 26, x: 0, y: -58, fontSize: 14, color: COLORS.AccentJade, bold: true, hAlign: 0 });

  const whiteCard = b.addPanel(leftPanel, 'WhiteSeatCard', { w: 256, h: 170, x: 0, y: 0, color: COLORS.BgSlateCard, alpha: 245 });
  b.addPanel(whiteCard, 'StoneIcon', { w: 32, h: 32, x: -96, y: 46, sprite: SPRITE_FRAMES.StoneWhite, color: '#FFFFFF', spriteType: 0 });
  b.addLabelNode(whiteCard, 'ColorTag', '执白（后手）', { w: 150, h: 28, x: 8, y: 46, fontSize: 15, color: COLORS.TextSecondary, bold: true, hAlign: 0 });
  b.addLabelNode(whiteCard, 'NameLabel', '等待入座', { w: 224, h: 32, x: 0, y: 4, fontSize: 19, color: COLORS.TextPrimary, bold: true, hAlign: 0 });
  b.addLabelNode(whiteCard, 'MetaLabel', '积分 1000 · 豆 1000', { w: 224, h: 26, x: 0, y: -28, fontSize: 14, color: COLORS.TextSecondary, hAlign: 0 });
  b.addLabelNode(whiteCard, 'StatusLabel', '● 在线', { w: 224, h: 26, x: 0, y: -58, fontSize: 14, color: COLORS.AccentJade, bold: true, hAlign: 0 });

  const hintCard = b.addPanel(leftPanel, 'HintCard', { w: 256, h: 165, x: 0, y: -195, color: COLORS.BgSlateCard, alpha: 230 });
  b.addLabelNode(leftPanel, 'HintLabel', '提示：点击棋盘交叉点即可落子；断线重连后会自动恢复完整棋盘与近 50 条房聊。', {
    w: 228, h: 130, x: 0, y: -195, fontSize: 14, color: COLORS.TextMuted, hAlign: 0, vAlign: 0, wrap: true, overflow: 1,
  });
  void hintCard;

  // 中间 15×15 棋盘框架
  const boardFrame = b.addPanel(body, 'BoardFrame', { w: 576, h: 576, x: -40, y: 0, color: '#9A6E31', alpha: 255 });
  const boardArea = b.addPanel(boardFrame, 'BoardArea', {
    w: 560, h: 560, x: 0, y: 0, sprite: SPRITE_FRAMES.GobanBoard15, color: '#FFFFFF', alpha: 255, spriteType: 0,
  });
  b.createNode(boardArea, 'PieceLayer', { w: 560, h: 560, x: 0, y: 0 });
  b.addPanel(boardArea, 'LastMoveDot', {
    w: 14, h: 14, x: 0, y: 0, sprite: SPRITE_FRAMES.LastMoveDot, color: '#FFFFFF', alpha: 255, spriteType: 0, active: false,
  });

  // 右侧房聊面板
  const chatPanel = b.addPanel(body, 'ChatPanel', { w: 340, h: 590, x: 448, y: 0, color: COLORS.BgSlateCard, alpha: 245 });
  b.addLabelNode(chatPanel, 'HeaderLabel', '房间聊天（近 50 条）', {
    w: 308, h: 36, x: 0, y: 266, fontSize: 17, color: COLORS.AccentGoldLight, bold: true, hAlign: 0,
  });

  b.addScrollView(chatPanel, 'ChatScroll', {
    w: 316, h: 462, x: 0, y: 12, bgColor: COLORS.BgDeepSlate, bgAlpha: 220, spacingY: 8, padT: 8, padB: 8,
  });

  const inputBar = b.createNode(chatPanel, 'InputBar', { w: 316, h: 46, x: 0, y: -256 });
  b.addEditBox(inputBar, 'ChatInput', '输入聊天内容，回车发送...', {
    w: 228, h: 42, x: -44, y: 0, maxLength: 200, fontSize: 15,
  });
  b.addButton(inputBar, 'SendBtn', '发送', {
    w: 78, h: 42, x: 119, y: 0, bgColor: COLORS.AccentGold, textColor: COLORS.TextDarkOnGold, fontSize: 15,
  });

  return b.build();
}

function buildDrawOfferModalPrefab() {
  const b = new PrefabBuilder('DrawOfferModalUI');
  const cover = b.addPanel(b.rootNodeId, 'Cover', {
    w: 1280, h: 720, widgetStretch: true, blockInput: true,
    sprite: SPRITE_FRAMES.WhiteSquare, color: '#000000', alpha: 215, spriteType: 0,
  });

  b.addPanel(cover, 'DialogBorder', { w: 464, h: 244, x: 0, y: 0, color: '#B47B1B', alpha: 220 });
  const dialog = b.addPanel(cover, 'Dialog', { w: 460, h: 240, x: 0, y: 0, color: COLORS.BgSlateDark, alpha: 255 });
  b.addLabelNode(dialog, 'TitleLabel', '对手请求和棋', {
    w: 400, h: 40, x: 0, y: 74, fontSize: 24, color: COLORS.AccentGoldLight, bold: true,
  });
  b.addLabelNode(dialog, 'MessageLabel', '对手向你发起了求和请求，是否同意本局和棋？', {
    w: 400, h: 64, x: 0, y: 12, fontSize: 16, color: COLORS.TextSecondary, wrap: true,
  });
  const btnRow = b.createNode(dialog, 'ButtonRow', { w: 380, h: 48, x: 0, y: -70 });
  b.addButton(btnRow, 'AcceptBtn', '同意和棋', {
    w: 165, h: 46, x: -96, y: 0, bgColor: COLORS.AccentJadeDark, textColor: COLORS.TextPrimary, fontSize: 17,
  });
  b.addButton(btnRow, 'RejectBtn', '拒绝继续', {
    w: 165, h: 46, x: 96, y: 0, bgColor: COLORS.DangerRedDark, textColor: COLORS.TextPrimary, fontSize: 17,
  });

  return b.build();
}

function buildGameOverModalPrefab() {
  const b = new PrefabBuilder('GameOverModalUI');
  const cover = b.addPanel(b.rootNodeId, 'Cover', {
    w: 1280, h: 720, widgetStretch: true, blockInput: true,
    sprite: SPRITE_FRAMES.WhiteSquare, color: '#000000', alpha: 215, spriteType: 0,
  });

  b.addPanel(cover, 'DialogBorder', { w: 624, h: 414, x: 0, y: 0, color: '#B47B1B', alpha: 220 });
  const dialog = b.addPanel(cover, 'Dialog', { w: 620, h: 410, x: 0, y: 0, color: COLORS.BgSlateDark, alpha: 255 });
  b.addLabelNode(dialog, 'TitleLabel', '对局结束', {
    w: 560, h: 46, x: 0, y: 154, fontSize: 30, color: COLORS.AccentGoldLight, bold: true,
  });
  b.addLabelNode(dialog, 'ReasonLabel', '五子连珠获胜', {
    w: 560, h: 30, x: 0, y: 110, fontSize: 17, color: COLORS.TextSecondary,
  });

  const detailsList = b.addPanel(dialog, 'DetailsList', {
    w: 560, h: 190, x: 0, y: -12, color: COLORS.BgDeepSlate, alpha: 255,
  });
  b.addLayout(detailsList, { layoutType: 2, resizeMode: 0, spacingY: 10, padT: 14, padB: 14 });

  b.addButton(dialog, 'ReturnLobbyBtn', '返回大厅', {
    w: 220, h: 48, x: 0, y: -152, bgColor: COLORS.AccentGold, textColor: COLORS.TextDarkOnGold, fontSize: 18,
  });

  return b.build();
}

function buildShopModalPrefab() {
  const b = new PrefabBuilder('ShopModalUI');
  const cover = b.addPanel(b.rootNodeId, 'Cover', {
    w: 1280, h: 720, widgetStretch: true, blockInput: true,
    sprite: SPRITE_FRAMES.WhiteSquare, color: '#000000', alpha: 215, spriteType: 0,
  });

  b.addPanel(cover, 'DialogBorder', { w: 864, h: 584, x: 0, y: 0, color: '#B47B1B', alpha: 220 });
  const dialog = b.addPanel(cover, 'Dialog', { w: 860, h: 580, x: 0, y: 0, color: COLORS.BgSlateDark, alpha: 255 });
  const header = b.createNode(dialog, 'Header', { w: 810, h: 64, x: 0, y: 248 });
  b.addLabelNode(header, 'TitleLabel', '棋亭商城', {
    w: 220, h: 40, x: -290, y: 6, fontSize: 26, color: COLORS.AccentGoldLight, bold: true, hAlign: 0,
  });
  b.addLabelNode(header, 'DayLabel', '逻辑业务日：--', {
    w: 360, h: 28, x: -10, y: 4, fontSize: 15, color: COLORS.TextSecondary, hAlign: 0,
  });
  b.addButton(header, 'CloseBtn', '关闭', {
    w: 92, h: 38, x: 356, y: 4, bgColor: COLORS.BgSlateHover, textColor: COLORS.TextPrimary, fontSize: 15,
  });

  b.addScrollView(dialog, 'ItemsScroll', {
    w: 812, h: 472, x: 0, y: -32, bgColor: COLORS.BgDeepSlate, bgAlpha: 255, spacingY: 12, padT: 12, padB: 12,
  });

  return b.build();
}

function buildRankModalPrefab() {
  const b = new PrefabBuilder('RankModalUI');
  const cover = b.addPanel(b.rootNodeId, 'Cover', {
    w: 1280, h: 720, widgetStretch: true, blockInput: true,
    sprite: SPRITE_FRAMES.WhiteSquare, color: '#000000', alpha: 215, spriteType: 0,
  });

  b.addPanel(cover, 'DialogBorder', { w: 844, h: 604, x: 0, y: 0, color: '#B47B1B', alpha: 220 });
  const dialog = b.addPanel(cover, 'Dialog', { w: 840, h: 600, x: 0, y: 0, color: COLORS.BgSlateDark, alpha: 255 });
  const header = b.createNode(dialog, 'Header', { w: 790, h: 64, x: 0, y: 258 });
  b.addLabelNode(header, 'TitleLabel', '全服双维度排行榜', {
    w: 260, h: 38, x: -260, y: 8, fontSize: 25, color: COLORS.AccentJade, bold: true, hAlign: 0,
  });
  b.addLabelNode(header, 'DescLabel', 'Redis ZSet 实时排行（同分先达优先）', {
    w: 360, h: 28, x: 40, y: 6, fontSize: 14, color: COLORS.TextMuted, hAlign: 0,
  });
  b.addButton(header, 'CloseBtn', '关闭', {
    w: 92, h: 38, x: 345, y: 6, bgColor: COLORS.BgSlateHover, textColor: COLORS.TextPrimary, fontSize: 15,
  });

  const tabBar = b.createNode(dialog, 'TabBar', { w: 790, h: 46, x: 0, y: 202 });
  b.addButton(tabBar, 'ScoreTabBtn', '竞技积分榜', {
    w: 180, h: 40, x: -302, y: 0, bgColor: COLORS.AccentGold, textColor: COLORS.TextDarkOnGold, fontSize: 16,
  });
  b.addButton(tabBar, 'BeansTabBtn', '欢乐豆榜', {
    w: 180, h: 40, x: -104, y: 0, bgColor: COLORS.BgSlateHover, textColor: COLORS.TextPrimary, fontSize: 16,
  });

  const myRankBar = b.addPanel(dialog, 'MyRankBar', { w: 790, h: 44, x: 0, y: 148, color: COLORS.BgSlateHover, alpha: 255 });
  b.addLabelNode(myRankBar, 'MyRankLabel', '我的排名：未上榜', {
    w: 750, h: 34, x: 0, y: 0, fontSize: 16, color: COLORS.AccentGoldLight, bold: true, hAlign: 0,
  });

  b.addScrollView(dialog, 'RankScroll', {
    w: 790, h: 398, x: 0, y: -84, bgColor: COLORS.BgDeepSlate, bgAlpha: 255, spacingY: 8, padT: 8, padB: 8,
  });

  return b.build();
}

function buildReplayModalPrefab() {
  const b = new PrefabBuilder('ReplayModalUI');
  const cover = b.addPanel(b.rootNodeId, 'Cover', {
    w: 1280, h: 720, widgetStretch: true, blockInput: true,
    sprite: SPRITE_FRAMES.WhiteSquare, color: '#000000', alpha: 215, spriteType: 0,
  });

  b.addPanel(cover, 'DialogBorder', { w: 1124, h: 644, x: 0, y: 0, color: '#B47B1B', alpha: 220 });
  const dialog = b.addPanel(cover, 'Dialog', { w: 1120, h: 640, x: 0, y: 0, color: COLORS.BgSlateDark, alpha: 255 });
  const header = b.createNode(dialog, 'Header', { w: 1070, h: 56, x: 0, y: 282 });
  b.addLabelNode(header, 'TitleLabel', '72 逻辑小时五子棋棋谱回放', {
    w: 520, h: 38, x: -270, y: 0, fontSize: 24, color: COLORS.AccentGoldLight, bold: true, hAlign: 0,
  });
  b.addButton(header, 'CloseBtn', '关闭', {
    w: 92, h: 38, x: 486, y: 0, bgColor: COLORS.BgSlateHover, textColor: COLORS.TextPrimary, fontSize: 15,
  });

  const body = b.createNode(dialog, 'Body', { w: 1070, h: 556, x: 0, y: -26 });

  const listPanel = b.addPanel(body, 'ListPanel', { w: 410, h: 546, x: -330, y: 0, color: COLORS.BgDeepSlate, alpha: 255 });
  b.addScrollView(listPanel, 'ReplayScroll', {
    w: 394, h: 530, x: 0, y: 0, spacingY: 10, padT: 12, padB: 12,
  });
  b.addLabelNode(listPanel, 'EmptyLabel', '暂无近 72 逻辑小时内的终局棋谱', {
    w: 360, h: 60, x: 0, y: 0, fontSize: 15, color: COLORS.TextMuted, active: false,
  });

  const playerPanel = b.addPanel(body, 'PlayerPanel', { w: 636, h: 546, x: 215, y: 0, color: COLORS.BgDeepSlate, alpha: 255 });
  const boardFrame = b.addPanel(playerPanel, 'BoardFrame', { w: 432, h: 432, x: 0, y: 44, color: '#9A6E31', alpha: 255 });
  const boardArea = b.addPanel(boardFrame, 'BoardArea', {
    w: 422, h: 422, x: 0, y: 0, sprite: SPRITE_FRAMES.GobanBoard15, color: '#FFFFFF', alpha: 255, spriteType: 0,
  });
  b.createNode(boardArea, 'PieceLayer', { w: 422, h: 422, x: 0, y: 0 });
  b.addPanel(boardArea, 'LastMoveDot', {
    w: 11, h: 11, x: 0, y: 0, sprite: SPRITE_FRAMES.LastMoveDot, color: '#FFFFFF', alpha: 255, spriteType: 0, active: false,
  });

  b.addLabelNode(playerPanel, 'StepInfoLabel', '请从左侧选择一局历史棋谱进行复盘', {
    w: 600, h: 32, x: 0, y: -194, fontSize: 15, color: COLORS.AccentGoldLight,
  });

  const ctrlBar = b.createNode(playerPanel, 'ControlBar', { w: 580, h: 46, x: 0, y: -240 });
  b.addButton(ctrlBar, 'BtnStart', '起点', { w: 96, h: 38, x: -224, y: 0, bgColor: COLORS.BgSlateHover, textColor: COLORS.TextPrimary, fontSize: 15 });
  b.addButton(ctrlBar, 'BtnPrev', '上一步', { w: 96, h: 38, x: -116, y: 0, bgColor: COLORS.BgSlateHover, textColor: COLORS.TextPrimary, fontSize: 15 });
  b.addButton(ctrlBar, 'BtnPlayPause', '自动播放', { w: 122, h: 40, x: 0, y: 0, bgColor: COLORS.AccentGold, textColor: COLORS.TextDarkOnGold, fontSize: 15 });
  b.addButton(ctrlBar, 'BtnNext', '下一步', { w: 96, h: 38, x: 116, y: 0, bgColor: COLORS.BgSlateHover, textColor: COLORS.TextPrimary, fontSize: 15 });
  b.addButton(ctrlBar, 'BtnEnd', '终局', { w: 96, h: 38, x: 224, y: 0, bgColor: COLORS.BgSlateHover, textColor: COLORS.TextPrimary, fontSize: 15 });

  return b.build();
}

function buildToastUIPrefab() {
  const b = new PrefabBuilder('ToastUI');
  const cover = b.createNode(b.rootNodeId, 'Cover', { w: 1280, h: 720, widgetStretch: true });
  b.addUIOpacity(b.rootNodeId, 255);
  const banner = b.addPanel(cover, 'Banner', {
    w: 580, h: 48, x: 0, y: 312, sprite: SPRITE_FRAMES.RoundedPill, color: COLORS.ToastInfoBg, alpha: 245,
  });
  b.addLabelNode(banner, 'MessageLabel', '提示消息', {
    w: 540, h: 38, x: 0, y: 0, fontSize: 16, color: COLORS.TextPrimary, bold: true, overflow: 2,
  });
  return b.build();
}

function buildWaitingUIPrefab() {
  const b = new PrefabBuilder('WaitingUI');
  const cover = b.addPanel(b.rootNodeId, 'Cover', {
    w: 1280, h: 720, widgetStretch: true, blockInput: true,
    sprite: SPRITE_FRAMES.WhiteSquare, color: '#000000', alpha: 150, spriteType: 0,
  });
  const box = b.addPanel(cover, 'Box', { w: 380, h: 110, x: 0, y: 0, color: COLORS.BgSlateDark, alpha: 248 });
  b.addLabelNode(box, 'MessageLabel', '正在连接服务器...', {
    w: 340, h: 48, x: 0, y: 0, fontSize: 18, color: COLORS.AccentGoldLight, bold: true, overflow: 2,
  });
  return b.build();
}

// ==================== Boot.scene（基于 Cocos 3.8.8 scene-2d.scene 精确模板） ====================

function buildBootScene() {
  const gameAppTypeId = compressUuid23(FIXED_UUIDS.GameAppScript);
  return [
    {
      __type__: 'cc.SceneAsset',
      _name: 'Boot',
      _objFlags: 0,
      _native: '',
      scene: { __id__: 1 },
    },
    {
      __type__: 'cc.Scene',
      _name: 'Boot',
      _objFlags: 0,
      _parent: null,
      _children: [{ __id__: 2 }],
      _active: true,
      _components: [],
      _prefab: { __id__: 16 },
      autoReleaseAssets: false,
      _globals: { __id__: 9 },
      _id: FIXED_UUIDS.BootScene,
    },
    {
      __type__: 'cc.Node',
      _name: 'Canvas',
      _objFlags: 0,
      _parent: { __id__: 1 },
      _children: [{ __id__: 3 }],
      _active: true,
      _components: [{ __id__: 5 }, { __id__: 6 }, { __id__: 7 }, { __id__: 8 }],
      _prefab: null,
      _lpos: { __type__: 'cc.Vec3', x: 640, y: 360, z: 0 },
      _lrot: { __type__: 'cc.Quat', x: 0, y: 0, z: 0, w: 1 },
      _lscale: { __type__: 'cc.Vec3', x: 1, y: 1, z: 1 },
      _layer: 33554432,
      _euler: { __type__: 'cc.Vec3', x: 0, y: 0, z: 0 },
      _id: makeFileId('Boot:Canvas'),
    },
    {
      __type__: 'cc.Node',
      _name: 'Camera',
      _objFlags: 0,
      _parent: { __id__: 2 },
      _children: [],
      _active: true,
      _components: [{ __id__: 4 }],
      _prefab: null,
      _lpos: { __type__: 'cc.Vec3', x: 0, y: 0, z: 1000 },
      _lrot: { __type__: 'cc.Quat', x: 0, y: 0, z: 0, w: 1 },
      _lscale: { __type__: 'cc.Vec3', x: 1, y: 1, z: 1 },
      _layer: 1073741824,
      _euler: { __type__: 'cc.Vec3', x: 0, y: 0, z: 0 },
      _id: makeFileId('Boot:Camera'),
    },
    {
      __type__: 'cc.Camera',
      _name: '',
      _objFlags: 0,
      node: { __id__: 3 },
      _enabled: true,
      __prefab: null,
      _projection: 0,
      _priority: 0,
      _fov: 45,
      _fovAxis: 0,
      _orthoHeight: 360,
      _near: 0,
      _far: 2000,
      _color: ccColor(COLORS.BgDeepSlate, 255),
      _depth: 1,
      _stencil: 0,
      _clearFlags: 7,
      _rect: { __type__: 'cc.Rect', x: 0, y: 0, width: 1, height: 1 },
      _aperture: 19,
      _shutter: 7,
      _iso: 0,
      _screenScale: 1,
      _visibility: 1108344832,
      _targetTexture: null,
      _id: makeFileId('Boot:CameraComp'),
    },
    {
      __type__: 'cc.UITransform',
      _name: '',
      _objFlags: 0,
      node: { __id__: 2 },
      _enabled: true,
      __prefab: null,
      _contentSize: { __type__: 'cc.Size', width: 1280, height: 720 },
      _anchorPoint: { __type__: 'cc.Vec2', x: 0.5, y: 0.5 },
      _id: makeFileId('Boot:CanvasUITransform'),
    },
    {
      __type__: 'cc.Canvas',
      _name: '',
      _objFlags: 0,
      node: { __id__: 2 },
      _enabled: true,
      __prefab: null,
      _cameraComponent: { __id__: 4 },
      _alignCanvasWithScreen: true,
      _id: makeFileId('Boot:CanvasComp'),
    },
    {
      __type__: 'cc.Widget',
      _name: '',
      _objFlags: 0,
      node: { __id__: 2 },
      _enabled: true,
      __prefab: null,
      _alignFlags: 45,
      _target: null,
      _left: 0,
      _right: 0,
      _top: 0,
      _bottom: 0,
      _horizontalCenter: 0,
      _verticalCenter: 0,
      _isAbsLeft: true,
      _isAbsRight: true,
      _isAbsTop: true,
      _isAbsBottom: true,
      _isAbsHorizontalCenter: true,
      _isAbsVerticalCenter: true,
      _originalWidth: 0,
      _originalHeight: 0,
      _alignMode: 2,
      _lockFlags: 0,
      _id: makeFileId('Boot:CanvasWidget'),
    },
    {
      __type__: gameAppTypeId,
      _name: '',
      _objFlags: 0,
      node: { __id__: 2 },
      _enabled: true,
      __prefab: null,
      _id: makeFileId('Boot:GameAppComp'),
    },
    {
      __type__: 'cc.SceneGlobals',
      ambient: { __id__: 10 },
      shadows: { __id__: 11 },
      _skybox: { __id__: 12 },
      fog: { __id__: 13 },
      octree: { __id__: 14 },
      skin: { __id__: 15 },
    },
    {
      __type__: 'cc.AmbientInfo',
      _skyColorHDR: { __type__: 'cc.Vec4', x: 0, y: 0, z: 0, w: 0.520833125 },
      _skyColor: { __type__: 'cc.Vec4', x: 0, y: 0, z: 0, w: 0.520833125 },
      _skyIllumHDR: 20000,
      _skyIllum: 20000,
      _groundAlbedoHDR: { __type__: 'cc.Vec4', x: 0, y: 0, z: 0, w: 0 },
      _groundAlbedo: { __type__: 'cc.Vec4', x: 0, y: 0, z: 0, w: 0 },
      _skyColorLDR: { __type__: 'cc.Vec4', x: 0.2, y: 0.5, z: 0.8, w: 1 },
      _skyIllumLDR: 20000,
      _groundAlbedoLDR: { __type__: 'cc.Vec4', x: 0.2, y: 0.2, z: 0.2, w: 1 },
    },
    {
      __type__: 'cc.ShadowsInfo',
      _enabled: false,
      _type: 0,
      _normal: { __type__: 'cc.Vec3', x: 0, y: 1, z: 0 },
      _distance: 0,
      _shadowColor: { __type__: 'cc.Color', r: 76, g: 76, b: 76, a: 255 },
      _maxReceived: 4,
      _size: { __type__: 'cc.Vec2', x: 512, y: 512 },
    },
    {
      __type__: 'cc.SkyboxInfo',
      _envLightingType: 0,
      _envmapHDR: null,
      _envmap: null,
      _envmapLDR: null,
      _diffuseMapHDR: null,
      _diffuseMapLDR: null,
      _enabled: false,
      _useHDR: true,
    },
    {
      __type__: 'cc.FogInfo',
      _type: 0,
      _fogColor: { __type__: 'cc.Color', r: 225, g: 225, b: 225, a: 255 },
      _enabled: false,
      _fogDensity: 0.3,
      _fogStart: 0.5,
      _fogEnd: 300,
      _fogAtten: 5,
      _fogTop: 1.5,
      _fogRange: 1.2,
      _accurate: false,
    },
    {
      __type__: 'cc.OctreeInfo',
      _enabled: false,
      _minPos: { __type__: 'cc.Vec3', x: -1024, y: -1024, z: -1024 },
      _maxPos: { __type__: 'cc.Vec3', x: 1024, y: 1024, z: 1024 },
      _depth: 8,
    },
    {
      __type__: 'cc.SkinInfo',
      _enabled: false,
      _scale: 5,
    },
    {
      __type__: 'cc.PrefabInfo',
      fileId: FIXED_UUIDS.BootScene,
    },
  ];
}

// ==================== 写盘逻辑 ====================

function writeJson(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
}

function main() {
  fs.mkdirSync(UI_SPRITES_DIR, { recursive: true });
  fs.mkdirSync(PREFABS_DIR, { recursive: true });
  fs.mkdirSync(SCENES_DIR, { recursive: true });
  fs.mkdirSync(SCRIPTS_DIR, { recursive: true });

  // 1. 生成 7 张轻量 UI / 棋盘 / 棋子 PNG 与 .png.meta
  const whiteSquareBuf = Buffer.alloc(8 * 8 * 4, 255);
  const spriteSpecs = [
    { name: 'WhiteSquare', uuid: FIXED_UUIDS.WhiteSquare, w: 8, h: 8, png: encodePngRgba(8, 8, whiteSquareBuf), border: { top: 0, bottom: 0, left: 0, right: 0 }, mipmap: false },
    { name: 'RoundedRect12', uuid: FIXED_UUIDS.RoundedRect12, w: 48, h: 48, png: makeRoundedRectPng(48, 48, 12), border: { top: 14, bottom: 14, left: 14, right: 14 }, mipmap: false },
    { name: 'RoundedPill', uuid: FIXED_UUIDS.RoundedPill, w: 64, h: 32, png: makeRoundedRectPng(64, 32, 16), border: { top: 8, bottom: 8, left: 16, right: 16 }, mipmap: false },
    { name: 'StoneBlack', uuid: FIXED_UUIDS.StoneBlack, w: 128, h: 128, png: makeStonePng(128, true), border: { top: 0, bottom: 0, left: 0, right: 0 }, mipmap: true },
    { name: 'StoneWhite', uuid: FIXED_UUIDS.StoneWhite, w: 128, h: 128, png: makeStonePng(128, false), border: { top: 0, bottom: 0, left: 0, right: 0 }, mipmap: true },
    { name: 'LastMoveDot', uuid: FIXED_UUIDS.LastMoveDot, w: 48, h: 48, png: makeLastMoveDotPng(48), border: { top: 0, bottom: 0, left: 0, right: 0 }, mipmap: true },
    { name: 'GobanBoard15', uuid: FIXED_UUIDS.GobanBoard15, w: 1120, h: 1120, png: makeGobanBoardPng(1120, 15), border: { top: 0, bottom: 0, left: 0, right: 0 }, mipmap: true },
  ];

  for (const sp of spriteSpecs) {
    const pngPath = path.join(UI_SPRITES_DIR, `${sp.name}.png`);
    fs.writeFileSync(pngPath, sp.png);
    writeJson(`${pngPath}.meta`, makeSpriteMeta(sp.name, sp.uuid, sp.w, sp.h, sp.border, sp.mipmap));
  }

  // 2. 生成 10 个零自定义脚本的 UI Prefab 与 .prefab.meta
  const prefabs = [
    ['LoginUI', buildLoginUIPrefab()],
    ['LobbyUI', buildLobbyUIPrefab()],
    ['GomokuRoomUI', buildGomokuRoomUIPrefab()],
    ['DrawOfferModalUI', buildDrawOfferModalPrefab()],
    ['GameOverModalUI', buildGameOverModalPrefab()],
    ['ShopModalUI', buildShopModalPrefab()],
    ['RankModalUI', buildRankModalPrefab()],
    ['ReplayModalUI', buildReplayModalPrefab()],
    ['ToastUI', buildToastUIPrefab()],
    ['WaitingUI', buildWaitingUIPrefab()],
  ];

  for (const [name, data] of prefabs) {
    const prefabPath = path.join(PREFABS_DIR, `${name}.prefab`);
    writeJson(prefabPath, data);
    writeJson(`${prefabPath}.meta`, {
      ver: '1.1.50',
      importer: 'prefab',
      imported: true,
      uuid: deterministicUuid(`prefab:${name}`),
      files: ['.json'],
      subMetas: {},
      userData: { syncNodeName: name },
    });
  }

  // 3. 生成 Boot.scene 与 .scene.meta + GameApp.ts.meta（固定 UUID，确保 Boot.scene 零脚本丢失）
  const bootScenePath = path.join(SCENES_DIR, 'Boot.scene');
  writeJson(bootScenePath, buildBootScene());
  writeJson(`${bootScenePath}.meta`, {
    ver: '1.1.50',
    importer: 'scene',
    imported: true,
    uuid: FIXED_UUIDS.BootScene,
    files: ['.json'],
    subMetas: {},
    userData: {},
  });

  writeJson(path.join(SCRIPTS_DIR, 'GameApp.ts.meta'), {
    ver: '4.0.24',
    importer: 'typescript',
    imported: true,
    uuid: FIXED_UUIDS.GameAppScript,
    files: [],
    subMetas: {},
    userData: {},
  });

  console.log(`[gen_ui_assets] 已生成 ${spriteSpecs.length} 张 UI 精灵、${prefabs.length} 个零脚本 Prefab 及 Boot.scene`);
}

main();
