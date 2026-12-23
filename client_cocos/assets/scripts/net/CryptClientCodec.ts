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

    public isHandshakeDone(): boolean {
        return this.aesRoundKeys !== null;
    }

    public createHandshakeFrame(): Uint8Array {
        this.rsaKeyPair = generateRsaKeyPair(NetConst.RsaKeyBits, BigInt(NetConst.RsaPublicExponent));
        const spkiDer = encodeRsaSpkiDer(this.rsaKeyPair.n, this.rsaKeyPair.e);
        return prependVarint32(spkiDer);
    }

    public encodeFrame(plainBytes: Uint8Array): Uint8Array {
        if (!this.aesRoundKeys) {
            throw new Error('AES 密钥尚未完成握手，无法发送加密帧');
        }
        const encrypted = aes128EcbEncryptPkcs7(plainBytes, this.aesRoundKeys);
        return prependVarint32(encrypted);
    }

    public feedChunk(chunk: Uint8Array): { handshakeJustFinished: boolean; payloads: Uint8Array[] } {
        this.recvBuffer = concatBytes(this.recvBuffer, chunk);
        const payloads: Uint8Array[] = [];
        let handshakeJustFinished = false;

        while (true) {
            const frame = tryReadVarint32Frame(this.recvBuffer);
            if (!frame) {
                break;
            }
            this.recvBuffer = frame.remaining;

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

            payloads.push(aes128EcbDecryptPkcs7(frame.body, this.aesRoundKeys));
        }

        return { handshakeJustFinished, payloads };
    }
}

// ==================== BigInt RSA-1024 工具 ====================

function getRandomBytes(length: number): Uint8Array {
    const out = new Uint8Array(length);
    const cryptoObj = globalThis.crypto;
    if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
        throw new Error('当前运行时缺少 crypto.getRandomValues 加密随机数接口');
    }
    cryptoObj.getRandomValues(out);
    return out;
}

function bytesToBigInt(bytes: Uint8Array): bigint {
    let hex = '0x';
    for (let i = 0; i < bytes.length; i++) {
        hex += bytes[i].toString(16).padStart(2, '0');
    }
    return bytes.length === 0 ? 0n : BigInt(hex);
}

function bigIntToBytes(value: bigint, fixedLength?: number): Uint8Array {
    if (value < 0n) {
        throw new Error('不支持负数转换为无符号大端字节序');
    }
    let hex = value.toString(16);
    if (hex.length % 2 !== 0) {
        hex = '0' + hex;
    }
    const rawLen = hex.length / 2;
    const len = fixedLength !== undefined ? fixedLength : rawLen;
    if (fixedLength !== undefined && rawLen > fixedLength) {
        throw new Error(`大整数溢出定长字节缓冲: ${rawLen} > ${fixedLength}`);
    }
    const out = new Uint8Array(len);
    const offset = len - rawLen;
    for (let i = 0; i < rawLen; i++) {
        out[offset + i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return out;
}

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
    if (mod === 1n) {
        return 0n;
    }
    let result = 1n;
    let b = ((base % mod) + mod) % mod;
    let e = exp;
    while (e > 0n) {
        if ((e & 1n) === 1n) {
            result = (result * b) % mod;
        }
        e >>= 1n;
        if (e > 0n) {
            b = (b * b) % mod;
        }
    }
    return result;
}

function gcd(a: bigint, b: bigint): bigint {
    let x = a;
    let y = b;
    while (y !== 0n) {
        const t = x % y;
        x = y;
        y = t;
    }
    return x;
}

function modInverse(a: bigint, m: bigint): bigint {
    let oldR = ((a % m) + m) % m;
    let r = m;
    let oldS = 1n;
    let s = 0n;
    while (r !== 0n) {
        const q = oldR / r;
        const nextR = oldR - q * r;
        oldR = r;
        r = nextR;
        const nextS = oldS - q * s;
        oldS = s;
        s = nextS;
    }
    if (oldR !== 1n) {
        throw new Error('模逆元不存在');
    }
    return ((oldS % m) + m) % m;
}

function isProbablePrime(n: bigint, rounds = 12): boolean {
    if (n < 2n) return false;
    if (n === 2n || n === 3n) return true;
    if ((n & 1n) === 0n) return false;

    for (let i = 0; i < SMALL_PRIMES.length; i++) {
        const p = SMALL_PRIMES[i];
        if (n === p) return true;
        if (n % p === 0n) return false;
    }

    let d = n - 1n;
    let s = 0;
    while ((d & 1n) === 0n) {
        d >>= 1n;
        s++;
    }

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
    return true;
}

function generatePrime(bits: number, e: bigint): bigint {
    const byteLen = bits / 8;
    while (true) {
        const buf = getRandomBytes(byteLen);
        // 置位最高两位，确保 p*q 严格为 2*bits 位
        buf[0] |= 0xc0;
        buf[byteLen - 1] |= 0x01;
        let candidate = bytesToBigInt(buf);

        // 线性步进搜素，显著降低随机字节调用次数
        for (let step = 0; step < 512; step++) {
            if (gcd(candidate - 1n, e) === 1n && isProbablePrime(candidate)) {
                return candidate;
            }
            candidate += 2n;
        }
    }
}

function generateRsaKeyPair(bits: number, e: bigint): RsaKeyPair {
    const halfBits = bits / 2;
    const minModulus = 1n << BigInt(bits - 1);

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
        const d = modInverse(e, phi);
        const dp = d % (p - 1n);
        const dq = d % (q - 1n);
        const qInv = modInverse(q, p);
        return { n, e, p, q, dp, dq, qInv };
    }
}

function derEncodeLength(len: number): Uint8Array {
    if (len < 0x80) {
        return new Uint8Array([len]);
    }
    const bytes: number[] = [];
    let tmp = len;
    while (tmp > 0) {
        bytes.unshift(tmp & 0xff);
        tmp >>= 8;
    }
    return new Uint8Array([0x80 | bytes.length, ...bytes]);
}

function derWrap(tag: number, content: Uint8Array): Uint8Array {
    const lenBytes = derEncodeLength(content.length);
    const out = new Uint8Array(1 + lenBytes.length + content.length);
    out[0] = tag;
    out.set(lenBytes, 1);
    out.set(content, 1 + lenBytes.length);
    return out;
}

function derEncodeInteger(value: bigint): Uint8Array {
    const raw = bigIntToBytes(value);
    if (raw.length > 0 && (raw[0] & 0x80) !== 0) {
        const padded = new Uint8Array(raw.length + 1);
        padded[0] = 0x00;
        padded.set(raw, 1);
        return derWrap(0x02, padded);
    }
    return derWrap(0x02, raw);
}

function encodeRsaSpkiDer(n: bigint, e: bigint): Uint8Array {
    const rsaPubKey = derWrap(0x30, concatBytes(derEncodeInteger(n), derEncodeInteger(e)));
    const bitStringBody = new Uint8Array(rsaPubKey.length + 1);
    bitStringBody[0] = 0x00;
    bitStringBody.set(rsaPubKey, 1);
    const bitString = derWrap(0x03, bitStringBody);
    return derWrap(0x30, concatBytes(RSA_OID_SPKI_ALGO, bitString));
}

function rsaPkcs1v15Decrypt(cipherBytes: Uint8Array, key: RsaKeyPair, modulusBytes: number): Uint8Array {
    const c = bytesToBigInt(cipherBytes);
    if (c >= key.n) {
        throw new Error('RSA 密文超出模数范围');
    }
    // 使用 CRT 加速解密
    const m1 = modPow(c % key.p, key.dp, key.p);
    const m2 = modPow(c % key.q, key.dq, key.q);
    const diff = ((m1 - m2) % key.p + key.p) % key.p;
    const h = (key.qInv * diff) % key.p;
    const m = m2 + h * key.q;

    const em = bigIntToBytes(m, modulusBytes);
    if (em[0] !== 0x00 || em[1] !== 0x02) {
        throw new Error('RSA PKCS1v15 解密块头校验失败');
    }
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
    return em.subarray(sep + 1);
}

// ==================== FIPS-197 AES-128-ECB + PKCS7 ====================

function xtime(a: number): number {
    return ((a << 1) ^ (((a >> 7) & 1) * 0x1b)) & 0xff;
}

function gmul(a: number, b: number): number {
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
    return p;
}

function expandAes128Key(key: Uint8Array): Uint8Array {
    const w = new Uint8Array(176);
    w.set(key, 0);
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
    return w;
}

function addRoundKey(state: Uint8Array, roundKeys: Uint8Array, round: number): void {
    const off = round * 16;
    for (let i = 0; i < 16; i++) {
        state[i] ^= roundKeys[off + i];
    }
}

function encryptAes128Block(input: Uint8Array, inOffset: number, output: Uint8Array, outOffset: number, roundKeys: Uint8Array): void {
    const s = new Uint8Array(16);
    for (let i = 0; i < 16; i++) {
        s[i] = input[inOffset + i];
    }
    addRoundKey(s, roundKeys, 0);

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

    output.set(s, outOffset);
}

function decryptAes128Block(input: Uint8Array, inOffset: number, output: Uint8Array, outOffset: number, roundKeys: Uint8Array): void {
    const s = new Uint8Array(16);
    for (let i = 0; i < 16; i++) {
        s[i] = input[inOffset + i];
    }
    addRoundKey(s, roundKeys, 10);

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

    output.set(s, outOffset);
}

function aes128EcbEncryptPkcs7(plain: Uint8Array, roundKeys: Uint8Array): Uint8Array {
    const blockSize = NetConst.AesBlockByteLength;
    const padLen = blockSize - (plain.length % blockSize);
    const padded = new Uint8Array(plain.length + padLen);
    padded.set(plain, 0);
    padded.fill(padLen, plain.length);

    const out = new Uint8Array(padded.length);
    for (let offset = 0; offset < padded.length; offset += blockSize) {
        encryptAes128Block(padded, offset, out, offset, roundKeys);
    }
    return out;
}

function aes128EcbDecryptPkcs7(cipher: Uint8Array, roundKeys: Uint8Array): Uint8Array {
    const blockSize = NetConst.AesBlockByteLength;
    if (cipher.length === 0 || cipher.length % blockSize !== 0) {
        throw new Error(`非法 AES 密文长度: ${cipher.length}`);
    }
    const out = new Uint8Array(cipher.length);
    for (let offset = 0; offset < cipher.length; offset += blockSize) {
        decryptAes128Block(cipher, offset, out, offset, roundKeys);
    }
    const padLen = out[out.length - 1];
    if (padLen < 1 || padLen > blockSize) {
        throw new Error(`非法 PKCS7 填充值: ${padLen}`);
    }
    for (let i = out.length - padLen; i < out.length; i++) {
        if (out[i] !== padLen) {
            throw new Error('AES PKCS7 填充校验失败');
        }
    }
    return out.subarray(0, out.length - padLen);
}

// ==================== varint32 分帧 ====================

export function prependVarint32(body: Uint8Array): Uint8Array {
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
    const out = new Uint8Array(header.length + body.length);
    out.set(header, 0);
    out.set(body, header.length);
    return out;
}

export function tryReadVarint32Frame(buf: Uint8Array): { body: Uint8Array; remaining: Uint8Array } | null {
    let length = 0;
    let shift = 0;
    let headerBytes = 0;
    const limit = Math.min(buf.length, NetConst.VarintMaxHeaderBytes);
    for (let i = 0; i < limit; i++) {
        const b = buf[i];
        length |= (b & 0x7f) << shift;
        headerBytes++;
        if ((b & 0x80) === 0) {
            const unsignedLen = length >>> 0;
            if (buf.length < headerBytes + unsignedLen) {
                return null;
            }
            return {
                body: buf.subarray(headerBytes, headerBytes + unsignedLen),
                remaining: buf.subarray(headerBytes + unsignedLen),
            };
        }
        shift += 7;
    }
    return null;
}

function concatBytes(a: Uint8Array, b: Uint8Array): Uint8Array {
    if (a.length === 0) return b;
    if (b.length === 0) return a;
    const merged = new Uint8Array(a.length + b.length);
    merged.set(a, 0);
    merged.set(b, a.length);
    return merged;
}
