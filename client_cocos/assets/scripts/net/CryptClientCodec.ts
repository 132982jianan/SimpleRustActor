import { NetConst } from '../constant/NetConst';

interface RsaKeyPair {
    n: bigint;
    e: bigint;
    p: bigint;
    q: bigint;
    dp: bigint;
    dq: bigint;
    qInv: bigint;
}

const SMALL_PRIMES: readonly bigint[] = [
    3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n, 53n,
    59n, 61n, 67n, 71n, 73n, 79n, 83n, 89n, 97n, 101n, 103n, 107n, 109n, 113n,
    127n, 131n, 137n, 139n, 149n, 151n, 157n, 163n, 167n, 173n, 179n, 181n,
    191n, 193n, 197n, 199n, 211n, 223n, 227n, 229n, 233n, 239n, 241n, 251n,
    257n, 263n, 269n, 271n, 277n, 281n, 283n,
];

const RSA_OID_SPKI_ALGO = new Uint8Array([
    0x30, 0x0d,
    0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01,
    0x05, 0x00,
]);

// FIPS-197 AES S-Box
const SBOX = new Uint8Array([
    0x63, 0x7c, 0x77, 0x7b, 0xf2, 0x6b, 0x6f, 0xc5, 0x30, 0x01, 0x67, 0x2b, 0xfe, 0xd7, 0xab, 0x76,
    0xca, 0x82, 0xc9, 0x7d, 0xfa, 0x59, 0x47, 0xf0, 0xad, 0xd4, 0xa2, 0xaf, 0x9c, 0xa4, 0x72, 0xc0,
    0xb7, 0xfd, 0x93, 0x26, 0x36, 0x3f, 0xf7, 0xcc, 0x34, 0xa5, 0xe5, 0xf1, 0x71, 0xd8, 0x31, 0x15,
    0x04, 0xc7, 0x23, 0xc3, 0x18, 0x96, 0x05, 0x9a, 0x07, 0x12, 0x80, 0xe2, 0xeb, 0x27, 0xb2, 0x75,
    0x09, 0x83, 0x2c, 0x1a, 0x1b, 0x6e, 0x5a, 0xa0, 0x52, 0x3b, 0xd6, 0xb3, 0x29, 0xe3, 0x2f, 0x84,
    0x53, 0xd1, 0x00, 0xed, 0x20, 0xfc, 0xb1, 0x5b, 0x6a, 0xcb, 0xbe, 0x39, 0x4a, 0x4c, 0x58, 0xcf,
    0xd0, 0xef, 0xaa, 0xfb, 0x43, 0x4d, 0x33, 0x85, 0x45, 0xf9, 0x02, 0x7f, 0x50, 0x3c, 0x9f, 0xa8,
    0x51, 0xa3, 0x40, 0x8f, 0x92, 0x9d, 0x38, 0xf5, 0xbc, 0xb6, 0xda, 0x21, 0x10, 0xff, 0xf3, 0xd2,
    0xcd, 0x0c, 0x13, 0xec, 0x5f, 0x97, 0x44, 0x17, 0xc4, 0xa7, 0x7e, 0x3d, 0x64, 0x5d, 0x19, 0x73,
    0x60, 0x81, 0x4f, 0xdc, 0x22, 0x2a, 0x90, 0x88, 0x46, 0xee, 0xb8, 0x14, 0xde, 0x5e, 0x0b, 0xdb,
    0xe0, 0x32, 0x3a, 0x0a, 0x49, 0x06, 0x24, 0x5c, 0xc2, 0xd3, 0xac, 0x62, 0x91, 0x95, 0xe4, 0x79,
    0xe7, 0xc8, 0x37, 0x6d, 0x8d, 0xd5, 0x4e, 0xa9, 0x6c, 0x56, 0xf4, 0xea, 0x65, 0x7a, 0xae, 0x08,
    0xba, 0x78, 0x25, 0x2e, 0x1c, 0xa6, 0xb4, 0xc6, 0xe8, 0xdd, 0x74, 0x1f, 0x4b, 0xbd, 0x8b, 0x8a,
    0x70, 0x3e, 0xb5, 0x66, 0x48, 0x03, 0xf6, 0x0e, 0x61, 0x35, 0x57, 0xb9, 0x86, 0xc1, 0x1d, 0x9e,
    0xe1, 0xf8, 0x98, 0x11, 0x69, 0xd9, 0x8e, 0x94, 0x9b, 0x1e, 0x87, 0xe9, 0xce, 0x55, 0x28, 0xdf,
    0x8c, 0xa1, 0x89, 0x0d, 0xbf, 0xe6, 0x42, 0x68, 0x41, 0x99, 0x2d, 0x0f, 0xb0, 0x54, 0xbb, 0x16,
]);

const INV_SBOX = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
    INV_SBOX[SBOX[i]] = i;
}

const RCON = new Uint8Array([0x00, 0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36]);

/**
 * 纯 TypeScript 零外部依赖的混合加密与 varint32 编解码器（与服务端 CryptSession 字节级对齐）：
 * 1. 生成 1024-bit RSA 密钥对，导出 X.509 SPKI DER 公钥附加 varint32 包头发送至 Game；
 * 2. 收到服务端首包后以 RSAES-PKCS1-V1_5 解密获得 16 字节 AES-128 密钥；
 * 3. 握手完成后全帧采用 AES-128-ECB + PKCS7 加解密并附加 varint32 长度前缀，支持粘包与半包重组。
 */
export class CryptClientCodec {
    private rsaKeyPair: RsaKeyPair | null = null;
    private aesRoundKeys: Uint8Array | null = null;
    private recvBuffer: Uint8Array = new Uint8Array(0);

    /** 判断当前连接是否已完成 RSA 握手并持有有效 AES 轮密钥 */
    public isHandshakeDone(): boolean {
        // 1. 检查 AES 扩展轮密钥是否已生成
        return this.aesRoundKeys !== null;
    }

    /** 生成客户端 RSA-1024 密钥对并封装带 varint32 包头的 SPKI DER 握手帧 */
    public createHandshakeFrame(): Uint8Array {
        // 1. 生成 1024 位 RSA 公私钥对
        this.rsaKeyPair = generateRsaKeyPair(NetConst.RsaKeyBits, BigInt(NetConst.RsaPublicExponent));
        // 2. 将公钥导出为标准 X.509 SPKI DER 字节流
        const spkiDer = encodeRsaSpkiDer(this.rsaKeyPair.n, this.rsaKeyPair.e);
        // 3. 附加 varint32 长度前缀并返回握手帧
        return prependVarint32(spkiDer);
    }

    /** 将业务明文载荷执行 AES-128-ECB + PKCS7 加密并封装 varint32 长度帧 */
    public encodeFrame(plainBytes: Uint8Array): Uint8Array {
        // 1. 校验 AES 轮密钥已就绪
        if (!this.aesRoundKeys) {
            throw new Error('AES 密钥尚未完成握手，无法发送加密帧');
        }
        // 2. 执行 PKCS7 填充与 AES-128-ECB 分块加密
        const encrypted = aes128EcbEncryptPkcs7(plainBytes, this.aesRoundKeys);
        // 3. 附加 varint32 长度头后返回完整发送帧
        return prependVarint32(encrypted);
    }

    /** 喂入网络字节分片，重组 varint32 完整帧并完成握手解密或业务载荷解密 */
    public feedChunk(chunk: Uint8Array): { handshakeJustFinished: boolean; payloads: Uint8Array[] } {
        // 1. 将新到达分片拼接到未消费接收缓冲区尾部
        this.recvBuffer = concatBytes(this.recvBuffer, chunk);
        const payloads: Uint8Array[] = [];
        let handshakeJustFinished = false;

        // 2. 循环拆解缓冲区中所有完整的 varint32 长度帧
        while (true) {
            const frame = tryReadVarint32Frame(this.recvBuffer);
            if (!frame) {
                break;
            }
            this.recvBuffer = frame.remaining;

            // 3. 尚未完成握手时，将首帧视为服务端下发的 RSA 加密 AES 密钥并解密展开轮密钥
            if (!this.aesRoundKeys) {
                if (!this.rsaKeyPair) {
                    throw new Error('缺少 RSA 密钥对，无法完成握手');
                }
                const rawAesKey = rsaPkcs1v15Decrypt(frame.body, this.rsaKeyPair, NetConst.RsaKeyBits / 8);
                if (rawAesKey.length !== NetConst.AesKeyByteLength) {
                    throw new Error(`非法 AES 密钥长度: ${rawAesKey.length}`);
                }
                this.aesRoundKeys = expandAes128Key(rawAesKey);
                handshakeJustFinished = true;
                continue;
            }

            // 4. 握手完成后的后续帧按 AES-128-ECB + PKCS7 解密并收集明文载荷
            payloads.push(aes128EcbDecryptPkcs7(frame.body, this.aesRoundKeys));
        }

        // 5. 返回本批次是否刚完成握手及解密出的明文载荷列表
        return { handshakeJustFinished, payloads };
    }
}

// ==================== BigInt RSA-1024 工具 ====================

/** 调用运行时加密安全随机源生成指定长度的随机字节数组 */
function getRandomBytes(length: number): Uint8Array {
    // 1. 分配目标长度缓冲区并校验 crypto.getRandomValues 可用性
    const out = new Uint8Array(length);
    const cryptoObj = globalThis.crypto;
    if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
        throw new Error('当前运行时缺少 crypto.getRandomValues 加密随机数接口');
    }
    // 2. 填充加密安全随机字节并返回
    cryptoObj.getRandomValues(out);
    return out;
}

/** 将无符号大端字节数组转换为 BigInt 整数 */
function bytesToBigInt(bytes: Uint8Array): bigint {
    // 1. 将每个字节转为两位十六进制字符拼接为 0x 前缀串
    let hex = '0x';
    for (let i = 0; i < bytes.length; i++) {
        hex += bytes[i].toString(16).padStart(2, '0');
    }
    // 2. 空数组返回 0n，否则解析为 BigInt
    return bytes.length === 0 ? 0n : BigInt(hex);
}

/** 将非负 BigInt 编码为无符号大端字节数组（支持可选定长左补零） */
function bigIntToBytes(value: bigint, fixedLength?: number): Uint8Array {
    // 1. 校验数值非负并转为偶数位十六进制字符串
    if (value < 0n) {
        throw new Error('不支持负数转换为无符号大端字节序');
    }
    let hex = value.toString(16);
    if (hex.length % 2 !== 0) {
        hex = '0' + hex;
    }
    // 2. 计算输出长度并校验定长缓冲是否溢出
    const rawLen = hex.length / 2;
    const len = fixedLength !== undefined ? fixedLength : rawLen;
    if (fixedLength !== undefined && rawLen > fixedLength) {
        throw new Error(`大整数溢出定长字节缓冲: ${rawLen} > ${fixedLength}`);
    }
    // 3. 右对齐写入大端字节并返回结果
    const out = new Uint8Array(len);
    const offset = len - rawLen;
    for (let i = 0; i < rawLen; i++) {
        out[offset + i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return out;
}

/** 使用二进制快速幂计算大整数模幂 (base ^ exp) mod mod */
function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
    // 1. 模数为 1 时直接返回 0n
    if (mod === 1n) {
        return 0n;
    }
    // 2. 将底数规范化到 [0, mod) 并初始化累乘结果
    let result = 1n;
    let b = ((base % mod) + mod) % mod;
    let e = exp;
    // 3. 按指数二进制位迭代平方与模乘
    while (e > 0n) {
        if ((e & 1n) === 1n) {
            result = (result * b) % mod;
        }
        e >>= 1n;
        if (e > 0n) {
            b = (b * b) % mod;
        }
    }
    // 4. 返回最终模幂结果
    return result;
}

/** 使用欧几里得辗转相除法计算两个大整数的最大公约数 */
function gcd(a: bigint, b: bigint): bigint {
    // 1. 迭代取余直至余数为 0
    let x = a;
    let y = b;
    while (y !== 0n) {
        const t = x % y;
        x = y;
        y = t;
    }
    // 2. 返回最大公约数
    return x;
}

/** 使用扩展欧几里得算法计算 a 在模 m 下的乘法逆元 */
function modInverse(a: bigint, m: bigint): bigint {
    // 1. 初始化余数与贝祖系数迭代变量
    let oldR = ((a % m) + m) % m;
    let r = m;
    let oldS = 1n;
    let s = 0n;
    // 2. 执行扩展欧几里得迭代直至余数归零
    while (r !== 0n) {
        const q = oldR / r;
        const nextR = oldR - q * r;
        oldR = r;
        r = nextR;
        const nextS = oldS - q * s;
        oldS = s;
        s = nextS;
    }
    // 3. 校验互素条件并将逆元归一化到 [0, m)
    if (oldR !== 1n) {
        throw new Error('模逆元不存在');
    }
    return ((oldS % m) + m) % m;
}

/** 使用小素数试除与 Miller-Rabin 概率算法检测大整数素性 */
function isProbablePrime(n: bigint, rounds = 12): boolean {
    // 1. 快速处理小于 2、2/3 及偶数边界情况
    if (n < 2n) return false;
    if (n === 2n || n === 3n) return true;
    if ((n & 1n) === 0n) return false;

    // 2. 先用预设小素数表做快速试除过滤合数
    for (let i = 0; i < SMALL_PRIMES.length; i++) {
        const p = SMALL_PRIMES[i];
        if (n === p) return true;
        if (n % p === 0n) return false;
    }

    // 3. 将 n - 1 分解为 d * 2^s 形式
    let d = n - 1n;
    let s = 0;
    while ((d & 1n) === 0n) {
        d >>= 1n;
        s++;
    }

    // 4. 执行指定轮次的随机底数 Miller-Rabin 素性测试
    const nMinus3 = n - 3n;
    const byteLen = Math.ceil(n.toString(2).length / 8);

    for (let r = 0; r < rounds; r++) {
        const rand = bytesToBigInt(getRandomBytes(byteLen));
        const a = 2n + (rand % nMinus3);
        let x = modPow(a, d, n);
        if (x === 1n || x === n - 1n) {
            continue;
        }
        let composite = true;
        for (let j = 1; j < s; j++) {
            x = (x * x) % n;
            if (x === n - 1n) {
                composite = false;
                break;
            }
        }
        if (composite) {
            return false;
        }
    }
    // 5. 全部轮次通过则判定为概率素数
    return true;
}

/** 生成指定比特长度且满足 gcd(p-1, e) = 1 的大素数 */
function generatePrime(bits: number, e: bigint): bigint {
    // 1. 按目标比特长度循环采样随机奇数起点
    const byteLen = bits / 8;
    while (true) {
        const buf = getRandomBytes(byteLen);
        // 2. 置位最高两位与最低位，确保位宽达标且为奇数
        buf[0] |= 0xc0;
        buf[byteLen - 1] |= 0x01;
        let candidate = bytesToBigInt(buf);

        // 3. 线性步进 +2 搜索满足与 e 互素且通过素性检测的候选值
        for (let step = 0; step < 512; step++) {
            if (gcd(candidate - 1n, e) === 1n && isProbablePrime(candidate)) {
                return candidate;
            }
            candidate += 2n;
        }
    }
}

/** 生成包含 CRT 参数的指定比特长度 RSA 密钥对 */
function generateRsaKeyPair(bits: number, e: bigint): RsaKeyPair {
    // 1. 计算单个素数位宽与模数最小下界
    const halfBits = bits / 2;
    const minModulus = 1n << BigInt(bits - 1);

    // 2. 循环生成两个不同大素数 p、q 并校验模数位宽与欧拉函数互素
    while (true) {
        const p = generatePrime(halfBits, e);
        const q = generatePrime(halfBits, e);
        if (p === q) {
            continue;
        }
        const n = p * q;
        if (n < minModulus) {
            continue;
        }
        const phi = (p - 1n) * (q - 1n);
        if (gcd(e, phi) !== 1n) {
            continue;
        }
        // 3. 计算私钥指数 d 以及 CRT 加速参数 dp、dq、qInv 并返回
        const d = modInverse(e, phi);
        const dp = d % (p - 1n);
        const dq = d % (q - 1n);
        const qInv = modInverse(q, p);
        return { n, e, p, q, dp, dq, qInv };
    }
}

/** 将长度值按 ASN.1 DER 规则编码为短格式或长格式长度字节 */
function derEncodeLength(len: number): Uint8Array {
    // 1. 小于 128 时直接采用单字节短格式编码
    if (len < 0x80) {
        return new Uint8Array([len]);
    }
    // 2. 大于等于 128 时按大端拆分长度字节并附加长格式头字节
    const bytes: number[] = [];
    let tmp = len;
    while (tmp > 0) {
        bytes.unshift(tmp & 0xff);
        tmp >>= 8;
    }
    return new Uint8Array([0x80 | bytes.length, ...bytes]);
}

/** 按 ASN.1 DER TLV 结构封装标签、长度与内容字节 */
function derWrap(tag: number, content: Uint8Array): Uint8Array {
    // 1. 编码内容长度字节并分配完整 TLV 输出缓冲
    const lenBytes = derEncodeLength(content.length);
    const out = new Uint8Array(1 + lenBytes.length + content.length);
    // 2. 依次写入 Tag、Length、Value 并返回
    out[0] = tag;
    out.set(lenBytes, 1);
    out.set(content, 1 + lenBytes.length);
    return out;
}

/** 将非负大整数编码为 ASN.1 DER INTEGER 字节序列 */
function derEncodeInteger(value: bigint): Uint8Array {
    // 1. 将大整数转为无符号大端字节
    const raw = bigIntToBytes(value);
    // 2. 若最高位为 1 则补前导 0x00 避免被解析为负数，再封装 INTEGER 标签 0x02
    if (raw.length > 0 && (raw[0] & 0x80) !== 0) {
        const padded = new Uint8Array(raw.length + 1);
        padded[0] = 0x00;
        padded.set(raw, 1);
        return derWrap(0x02, padded);
    }
    return derWrap(0x02, raw);
}

/** 将 RSA 公钥 (n, e) 编码为标准 X.509 SubjectPublicKeyInfo DER 格式 */
function encodeRsaSpkiDer(n: bigint, e: bigint): Uint8Array {
    // 1. 编码 PKCS#1 RSAPublicKey SEQUENCE { n, e }
    const rsaPubKey = derWrap(0x30, concatBytes(derEncodeInteger(n), derEncodeInteger(e)));
    // 2. 前置未用比特数 0x00 并封装为 BIT STRING (0x03)
    const bitStringBody = new Uint8Array(rsaPubKey.length + 1);
    bitStringBody[0] = 0x00;
    bitStringBody.set(rsaPubKey, 1);
    const bitString = derWrap(0x03, bitStringBody);
    // 3. 拼接 RSA 算法标识 OID 与 BIT STRING 并封装外层 SEQUENCE
    return derWrap(0x30, concatBytes(RSA_OID_SPKI_ALGO, bitString));
}

/** 使用 CRT 加速执行 RSAES-PKCS1-V1_5 解密并校验移除填充 */
function rsaPkcs1v15Decrypt(cipherBytes: Uint8Array, key: RsaKeyPair, modulusBytes: number): Uint8Array {
    // 1. 将密文字节转为大整数并校验小于模数 n
    const c = bytesToBigInt(cipherBytes);
    if (c >= key.n) {
        throw new Error('RSA 密文超出模数范围');
    }
    // 2. 利用中国剩余定理（CRT）分模计算并合并明文大整数 m
    const m1 = modPow(c % key.p, key.dp, key.p);
    const m2 = modPow(c % key.q, key.dq, key.q);
    const diff = ((m1 - m2) % key.p + key.p) % key.p;
    const h = (key.qInv * diff) % key.p;
    const m = m2 + h * key.q;

    // 3. 还原定长编码块并校验 PKCS#1 v1.5 块头 0x00 0x02
    const em = bigIntToBytes(m, modulusBytes);
    if (em[0] !== 0x00 || em[1] !== 0x02) {
        throw new Error('RSA PKCS1v15 解密块头校验失败');
    }
    // 4. 查找非零填充后的 0x00 分隔字节并校验最小 8 字节填充长度
    let sep = -1;
    for (let i = 2; i < em.length; i++) {
        if (em[i] === 0x00) {
            sep = i;
            break;
        }
    }
    if (sep < 10) {
        throw new Error('RSA PKCS1v15 填充长度不足');
    }
    // 5. 截取分隔符之后的明文载荷返回
    return em.subarray(sep + 1);
}

// ==================== FIPS-197 AES-128-ECB + PKCS7 ====================

/** 计算有限域 GF(2^8) 上乘以 2 的 xtime 变换 */
function xtime(a: number): number {
    // 1. 左移一位并在原最高位为 1 时异或 AES 不可约多项式 0x1b
    return ((a << 1) ^ (((a >> 7) & 1) * 0x1b)) & 0xff;
}

/** 计算有限域 GF(2^8) 上的字节乘法 */
function gmul(a: number, b: number): number {
    // 1. 按乘数 b 的 8 个比特位循环累加异或与 xtime 移位
    let p = 0;
    let aa = a;
    let bb = b;
    for (let i = 0; i < 8; i++) {
        if ((bb & 1) !== 0) {
            p ^= aa;
        }
        aa = xtime(aa);
        bb >>= 1;
    }
    // 2. 返回有限域乘积字节
    return p;
}

/** 按 FIPS-197 规范将 16 字节 AES-128 初始密钥扩展为 176 字节 11 轮密钥 */
function expandAes128Key(key: Uint8Array): Uint8Array {
    // 1. 分配 176 字节轮密钥表并拷入第 0 轮初始密钥
    const w = new Uint8Array(176);
    w.set(key, 0);
    // 2. 依次派生第 4~43 个 32 位字（每 4 个字执行 RotWord、SubWord 与 Rcon 异或）
    for (let i = 4; i < 44; i++) {
        const prev = (i - 1) * 4;
        let t0 = w[prev];
        let t1 = w[prev + 1];
        let t2 = w[prev + 2];
        let t3 = w[prev + 3];
        if (i % 4 === 0) {
            const rot0 = SBOX[t1] ^ RCON[i / 4];
            const rot1 = SBOX[t2];
            const rot2 = SBOX[t3];
            const rot3 = SBOX[t0];
            t0 = rot0;
            t1 = rot1;
            t2 = rot2;
            t3 = rot3;
        }
        const base = (i - 4) * 4;
        const dst = i * 4;
        w[dst] = w[base] ^ t0;
        w[dst + 1] = w[base + 1] ^ t1;
        w[dst + 2] = w[base + 2] ^ t2;
        w[dst + 3] = w[base + 3] ^ t3;
    }
    // 3. 返回完整扩展轮密钥表
    return w;
}

/** 将指定轮次的 16 字节轮密钥异或叠加到 AES 状态矩阵 */
function addRoundKey(state: Uint8Array, roundKeys: Uint8Array, round: number): void {
    // 1. 定位当前轮密钥偏移并逐字节与状态数组异或
    const off = round * 16;
    for (let i = 0; i < 16; i++) {
        state[i] ^= roundKeys[off + i];
    }
}

/** 对单个 16 字节分组执行标准 FIPS-197 AES-128 加密 */
function encryptAes128Block(input: Uint8Array, inOffset: number, output: Uint8Array, outOffset: number, roundKeys: Uint8Array): void {
    // 1. 拷入输入分组并执行初始第 0 轮轮密钥加
    const s = new Uint8Array(16);
    for (let i = 0; i < 16; i++) {
        s[i] = input[inOffset + i];
    }
    addRoundKey(s, roundKeys, 0);

    // 2. 执行第 1~10 轮加密迭代（SubBytes -> ShiftRows -> 可选 MixColumns -> AddRoundKey）
    for (let round = 1; round <= 10; round++) {
        // SubBytes
        for (let i = 0; i < 16; i++) {
            s[i] = SBOX[s[i]];
        }
        // ShiftRows (column-major state)
        let t = s[1]; s[1] = s[5]; s[5] = s[9]; s[9] = s[13]; s[13] = t;
        t = s[2]; s[2] = s[10]; s[10] = t;
        t = s[6]; s[6] = s[14]; s[14] = t;
        t = s[15]; s[15] = s[11]; s[11] = s[7]; s[7] = s[3]; s[3] = t;

        // MixColumns (skip final round)
        if (round < 10) {
            for (let c = 0; c < 4; c++) {
                const idx = c * 4;
                const a0 = s[idx];
                const a1 = s[idx + 1];
                const a2 = s[idx + 2];
                const a3 = s[idx + 3];
                const xorAll = a0 ^ a1 ^ a2 ^ a3;
                s[idx] = a0 ^ xorAll ^ xtime(a0 ^ a1);
                s[idx + 1] = a1 ^ xorAll ^ xtime(a1 ^ a2);
                s[idx + 2] = a2 ^ xorAll ^ xtime(a2 ^ a3);
                s[idx + 3] = a3 ^ xorAll ^ xtime(a3 ^ a0);
            }
        }
        addRoundKey(s, roundKeys, round);
    }

    // 3. 将加密后的 16 字节状态写回输出缓冲指定偏移
    output.set(s, outOffset);
}

/** 对单个 16 字节分组执行标准 FIPS-197 AES-128 解密 */
function decryptAes128Block(input: Uint8Array, inOffset: number, output: Uint8Array, outOffset: number, roundKeys: Uint8Array): void {
    // 1. 拷入密文分组并执行第 10 轮初始轮密钥加
    const s = new Uint8Array(16);
    for (let i = 0; i < 16; i++) {
        s[i] = input[inOffset + i];
    }
    addRoundKey(s, roundKeys, 10);

    // 2. 逆序执行第 9~0 轮解密迭代（InvShiftRows -> InvSubBytes -> AddRoundKey -> 可选 InvMixColumns）
    for (let round = 9; round >= 0; round--) {
        // InvShiftRows
        let t = s[13]; s[13] = s[9]; s[9] = s[5]; s[5] = s[1]; s[1] = t;
        t = s[2]; s[2] = s[10]; s[10] = t;
        t = s[6]; s[6] = s[14]; s[14] = t;
        t = s[3]; s[3] = s[7]; s[7] = s[11]; s[11] = s[15]; s[15] = t;

        // InvSubBytes
        for (let i = 0; i < 16; i++) {
            s[i] = INV_SBOX[s[i]];
        }
        addRoundKey(s, roundKeys, round);

        // InvMixColumns (skip round 0)
        if (round > 0) {
            for (let c = 0; c < 4; c++) {
                const idx = c * 4;
                const a0 = s[idx];
                const a1 = s[idx + 1];
                const a2 = s[idx + 2];
                const a3 = s[idx + 3];
                s[idx] = gmul(a0, 14) ^ gmul(a1, 11) ^ gmul(a2, 13) ^ gmul(a3, 9);
                s[idx + 1] = gmul(a0, 9) ^ gmul(a1, 14) ^ gmul(a2, 11) ^ gmul(a3, 13);
                s[idx + 2] = gmul(a0, 13) ^ gmul(a1, 9) ^ gmul(a2, 14) ^ gmul(a3, 11);
                s[idx + 3] = gmul(a0, 11) ^ gmul(a1, 13) ^ gmul(a2, 9) ^ gmul(a3, 14);
            }
        }
    }

    // 3. 将解密后的 16 字节明文写回输出缓冲指定偏移
    output.set(s, outOffset);
}

/** 使用 AES-128-ECB 模式与 PKCS7 填充加密任意长度明文 */
function aes128EcbEncryptPkcs7(plain: Uint8Array, roundKeys: Uint8Array): Uint8Array {
    // 1. 计算 PKCS7 填充字节数并构造分组对齐的明文缓冲
    const blockSize = NetConst.AesBlockByteLength;
    const padLen = blockSize - (plain.length % blockSize);
    const padded = new Uint8Array(plain.length + padLen);
    padded.set(plain, 0);
    padded.fill(padLen, plain.length);

    // 2. 按 16 字节分组逐块执行 AES-128 加密
    const out = new Uint8Array(padded.length);
    for (let offset = 0; offset < padded.length; offset += blockSize) {
        encryptAes128Block(padded, offset, out, offset, roundKeys);
    }
    // 3. 返回完整密文字节数组
    return out;
}

/** 使用 AES-128-ECB 模式解密密文并校验剥离 PKCS7 填充 */
function aes128EcbDecryptPkcs7(cipher: Uint8Array, roundKeys: Uint8Array): Uint8Array {
    // 1. 校验密文非空且长度为 16 字节整数倍
    const blockSize = NetConst.AesBlockByteLength;
    if (cipher.length === 0 || cipher.length % blockSize !== 0) {
        throw new Error(`非法 AES 密文长度: ${cipher.length}`);
    }
    // 2. 按 16 字节分组逐块执行 AES-128 解密
    const out = new Uint8Array(cipher.length);
    for (let offset = 0; offset < cipher.length; offset += blockSize) {
        decryptAes128Block(cipher, offset, out, offset, roundKeys);
    }
    // 3. 校验尾部 PKCS7 填充值范围与字节一致性
    const padLen = out[out.length - 1];
    if (padLen < 1 || padLen > blockSize) {
        throw new Error(`非法 PKCS7 填充值: ${padLen}`);
    }
    for (let i = out.length - padLen; i < out.length; i++) {
        if (out[i] !== padLen) {
            throw new Error('AES PKCS7 填充校验失败');
        }
    }
    // 4. 剥离尾部填充并返回明文切片
    return out.subarray(0, out.length - padLen);
}

// ==================== varint32 分帧 ====================

/** 为字节载荷前置无符号 varint32 长度前缀头 */
export function prependVarint32(body: Uint8Array): Uint8Array {
    // 1. 按每 7 位一组将载荷长度编码为 varint32 字节序列
    const header: number[] = [];
    let value = body.length >>> 0;
    while (true) {
        if ((value & ~0x7f) === 0) {
            header.push(value);
            break;
        }
        header.push((value & 0x7f) | 0x80);
        value >>>= 7;
    }
    // 2. 合并长度头与载荷体并返回完整帧
    const out = new Uint8Array(header.length + body.length);
    out.set(header, 0);
    out.set(body, header.length);
    return out;
}

/** 尝试从缓冲区头部解析一个完整的 varint32 长度帧（半包时返回 null） */
export function tryReadVarint32Frame(buf: Uint8Array): { body: Uint8Array; remaining: Uint8Array } | null {
    // 1. 初始化长度累加器、位移计数与最大头部读取上限
    let length = 0;
    let shift = 0;
    let headerBytes = 0;
    const limit = Math.min(buf.length, NetConst.VarintMaxHeaderBytes);
    // 2. 逐字节读取 varint32 长度头，遇到最高位为 0 的末字节时校验载荷是否完整
    for (let i = 0; i < limit; i++) {
        const b = buf[i];
        length |= (b & 0x7f) << shift;
        headerBytes++;
        if ((b & 0x80) === 0) {
            const unsignedLen = length >>> 0;
            if (buf.length < headerBytes + unsignedLen) {
                return null;
            }
            // 3. 数据充足时切片返回帧体与剩余未消费字节
            return {
                body: buf.subarray(headerBytes, headerBytes + unsignedLen),
                remaining: buf.subarray(headerBytes + unsignedLen),
            };
        }
        shift += 7;
    }
    // 4. 长度头尚未收全时返回 null 等待后续字节分片
    return null;
}

/** 拼接两段 Uint8Array 字节数组（任一为空时直接零拷贝复用另一段） */
function concatBytes(a: Uint8Array, b: Uint8Array): Uint8Array {
    // 1. 任一输入为空数组时直接返回另一段避免无谓拷贝
    if (a.length === 0) return b;
    if (b.length === 0) return a;
    // 2. 分配合并长度缓冲并顺序拷贝两段数据
    const merged = new Uint8Array(a.length + b.length);
    merged.set(a, 0);
    merged.set(b, a.length);
    return merged;
}
