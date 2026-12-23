using System;
using System.Collections.Generic;
using System.IO;
using System.Security.Cryptography;

namespace SimpleRustActor
{
    /*
     功能：客户端混合加密与 varint32 分帧编解码器（与 Rust 服务端 CryptSession 字节级对齐），
          负责 RSA-1024 公钥握手、RSAES-PKCS1-V1_5 解密 AES 密钥以及 AES-128-ECB/PKCS7 全帧加解密。
     */
    public sealed class CryptClientCodec : IDisposable
    {
        private RSA _rsa;
        private byte[] _aesKey;
        private readonly List<byte> _recvBuffer = new List<byte>(4096);

        public bool IsHandshakeDone => _aesKey != null;

        /// <summary>生成 1024-bit RSA 密钥对并构建带 varint32 包头的 SPKI DER 握手首帧</summary>
        public byte[] CreateHandshakeFrame()
        {
            // 1. 释放旧密钥并生成新的 1024-bit RSA 密钥对
            _rsa?.Dispose();
            _rsa = RSA.Create(1024);

            // 2. 导出公钥参数并按 X.509 SPKI DER 格式编码
            RSAParameters pub = _rsa.ExportParameters(false);
            byte[] spkiDer = EncodeRsaPublicKeySpkiDer(pub);

            // 3. 附加 varint32 帧长度前缀返回
            return PrependVarint32(spkiDer);
        }

        /// <summary>使用协商好的 AES-128 密钥加密明文业务包并附加 varint32 包头</summary>
        public byte[] EncodeFrame(byte[] plainBytes)
        {
            // 1. 校验握手是否已完成
            if (_aesKey == null)
            {
                throw new InvalidOperationException("AES 密钥尚未完成握手，无法发送加密帧");
            }

            // 2. 执行 AES-128-ECB/PKCS7 加密并写入长度前缀
            byte[] encrypted = AesEcbEncrypt(plainBytes ?? Array.Empty<byte>(), _aesKey);
            return PrependVarint32(encrypted);
        }

        /// <summary>喂入 WebSocket 原始二进制块，处理粘包/半包并产出解密后的明文业务帧</summary>
        public void FeedChunk(byte[] chunk, int count, out bool handshakeJustFinished, List<byte[]> outPayloads)
        {
            // 1. 追加新到达的字节块至接收缓冲区
            handshakeJustFinished = false;
            if (chunk != null && count > 0)
            {
                for (int i = 0; i < count; i++)
                {
                    _recvBuffer.Add(chunk[i]);
                }
            }

            // 2. 循环拆解完整的 varint32 帧并按握手阶段分别解密
            while (TryReadVarint32Frame(_recvBuffer, out byte[] frameBody))
            {
                if (_aesKey == null)
                {
                    // 2.1 首帧使用 RSA 私钥解密获得 16 字节 AES-128 会话密钥
                    if (_rsa == null)
                    {
                        throw new InvalidOperationException("缺少 RSA 密钥对");
                    }

                    byte[] rawAesKey = _rsa.Decrypt(frameBody, RSAEncryptionPadding.Pkcs1);
                    if (rawAesKey.Length != 16)
                    {
                        throw new InvalidDataException($"非法 AES 密钥长度: {rawAesKey.Length}");
                    }

                    _aesKey = rawAesKey;
                    handshakeJustFinished = true;
                    continue;
                }

                // 2.2 业务帧使用 AES-128-ECB/PKCS7 解密并投递给上层
                byte[] plain = AesEcbDecrypt(frameBody, _aesKey);
                outPayloads.Add(plain);
            }
        }

        /// <summary>释放 RSA 密钥、AES 密钥与接收缓冲</summary>
        public void Dispose()
        {
            // 1. 清理非托管密钥与内存缓冲
            _rsa?.Dispose();
            _rsa = null;
            _aesKey = null;
            _recvBuffer.Clear();
        }

        /// <summary>执行 AES-128-ECB/PKCS7 加密</summary>
        private static byte[] AesEcbEncrypt(byte[] plain, byte[] key)
        {
            // 1. 构造 AES-128-ECB 加密器并转换整包
            using (var aes = Aes.Create())
            {
                aes.KeySize = 128;
                aes.BlockSize = 128;
                aes.Mode = CipherMode.ECB;
                aes.Padding = PaddingMode.PKCS7;
                aes.Key = key;

                using (ICryptoTransform encryptor = aes.CreateEncryptor())
                {
                    return encryptor.TransformFinalBlock(plain, 0, plain.Length);
                }
            }
        }

        /// <summary>执行 AES-128-ECB/PKCS7 解密</summary>
        private static byte[] AesEcbDecrypt(byte[] cipher, byte[] key)
        {
            // 1. 构造 AES-128-ECB 解密器并还原明文
            using (var aes = Aes.Create())
            {
                aes.KeySize = 128;
                aes.BlockSize = 128;
                aes.Mode = CipherMode.ECB;
                aes.Padding = PaddingMode.PKCS7;
                aes.Key = key;

                using (ICryptoTransform decryptor = aes.CreateDecryptor())
                {
                    return decryptor.TransformFinalBlock(cipher, 0, cipher.Length);
                }
            }
        }

        /// <summary>为载荷附加 Protobuf 兼容的 varint32 长度前缀</summary>
        public static byte[] PrependVarint32(byte[] body)
        {
            // 1. 编码 varint32 帧头字节
            uint value = (uint)body.Length;
            var header = new byte[5];
            int headerLen = 0;
            while (true)
            {
                if ((value & ~0x7Fu) == 0)
                {
                    header[headerLen++] = (byte)value;
                    break;
                }
                header[headerLen++] = (byte)((value & 0x7Fu) | 0x80u);
                value >>= 7;
            }

            // 2. 拼接帧头与帧体返回
            var output = new byte[headerLen + body.Length];
            Buffer.BlockCopy(header, 0, output, 0, headerLen);
            Buffer.BlockCopy(body, 0, output, headerLen, body.Length);
            return output;
        }

        /// <summary>尝试从缓冲区头部拆解一帧完整的 varint32 帧体</summary>
        private static bool TryReadVarint32Frame(List<byte> buf, out byte[] body)
        {
            // 1. 逐字节扫描最多 5 字节的 varint32 长度字段
            body = null;
            int length = 0;
            int shift = 0;
            int headerBytes = 0;
            int maxScan = Math.Min(buf.Count, 5);

            for (int i = 0; i < maxScan; i++)
            {
                byte b = buf[i];
                length |= (b & 0x7F) << shift;
                headerBytes++;
                if ((b & 0x80) == 0)
                {
                    // 2. 校验完整性并截取帧体，同时移除已消费字节
                    if (length < 0)
                    {
                        throw new InvalidDataException("非法的负 varint32 长度");
                    }
                    if (buf.Count < headerBytes + length)
                    {
                        return false;
                    }

                    body = new byte[length];
                    buf.CopyTo(headerBytes, body, 0, length);
                    buf.RemoveRange(0, headerBytes + length);
                    return true;
                }
                shift += 7;
            }

            // 3. 超过 5 字节仍未结束则判定协议帧头损坏
            if (buf.Count >= 5)
            {
                throw new InvalidDataException("varint32 帧头超过 5 字节上限");
            }
            return false;
        }

        /// <summary>纯托管 X.509 SubjectPublicKeyInfo (SPKI) DER 编码，跨 .NET Profile 稳定兼容</summary>
        private static byte[] EncodeRsaPublicKeySpkiDer(RSAParameters pub)
        {
            // 1. 编码 PKCS#1 RSAPublicKey SEQUENCE { modulus, publicExponent }
            byte[] modulusDer = DerInteger(pub.Modulus);
            byte[] exponentDer = DerInteger(pub.Exponent);
            byte[] rsaPubKeySeq = DerSequence(modulusDer, exponentDer);

            // 2. 包装为 BIT STRING 并拼接 rsaEncryption OID (1.2.840.113549.1.1.1) + NULL
            byte[] bitString = DerBitString(rsaPubKeySeq);
            byte[] algoId = new byte[]
            {
                0x30, 0x0D,
                0x06, 0x09, 0x2A, 0x86, 0x48, 0x86, 0xF7, 0x0D, 0x01, 0x01, 0x01,
                0x05, 0x00
            };

            // 3. 组装外层 SubjectPublicKeyInfo SEQUENCE
            return DerSequence(algoId, bitString);
        }

        /// <summary>将无符号大端整数字节编码为 ASN.1 DER INTEGER</summary>
        private static byte[] DerInteger(byte[] unsignedBigEndian)
        {
            // 1. 跳过前导 0 字节，仅保留最短有效大端表示
            int offset = 0;
            while (offset < unsignedBigEndian.Length - 1 && unsignedBigEndian[offset] == 0)
            {
                offset++;
            }

            // 2. 若最高位为 1 则前置 0x00 避免被解析为负数
            int len = unsignedBigEndian.Length - offset;
            bool needLeadingZero = (unsignedBigEndian[offset] & 0x80) != 0;
            int contentLen = len + (needLeadingZero ? 1 : 0);

            // 3. 写入 INTEGER 标签 (0x02)、长度与正数内容
            using (var ms = new MemoryStream(contentLen + 6))
            {
                ms.WriteByte(0x02);
                WriteDerLength(ms, contentLen);
                if (needLeadingZero) ms.WriteByte(0x00);
                ms.Write(unsignedBigEndian, offset, len);
                return ms.ToArray();
            }
        }

        /// <summary>将字节数组封装为 ASN.1 DER BIT STRING（0 个未使用位）</summary>
        private static byte[] DerBitString(byte[] content)
        {
            // 1. 写入 BIT STRING 标签 (0x03)、总长度、补零计数 0x00 与原始数据
            using (var ms = new MemoryStream(content.Length + 7))
            {
                ms.WriteByte(0x03);
                WriteDerLength(ms, content.Length + 1);
                ms.WriteByte(0x00);
                ms.Write(content, 0, content.Length);
                return ms.ToArray();
            }
        }

        /// <summary>将多个已编码子元素顺序拼装为 ASN.1 DER SEQUENCE</summary>
        private static byte[] DerSequence(params byte[][] parts)
        {
            // 1. 汇总全部子元素的总字节长度
            int total = 0;
            for (int i = 0; i < parts.Length; i++) total += parts[i].Length;

            // 2. 写入 SEQUENCE 标签 (0x30)、总长度并依次拷贝子元素
            using (var ms = new MemoryStream(total + 6))
            {
                ms.WriteByte(0x30);
                WriteDerLength(ms, total);
                for (int i = 0; i < parts.Length; i++)
                {
                    ms.Write(parts[i], 0, parts[i].Length);
                }
                return ms.ToArray();
            }
        }

        /// <summary>按 ASN.1 DER 短格式/长格式向流写入长度字段</summary>
        private static void WriteDerLength(Stream stream, int length)
        {
            // 1. 按长度区间分别以单字节短格式或 1/2 字节长格式写入
            if (length < 0x80)
            {
                stream.WriteByte((byte)length);
            }
            else if (length <= 0xFF)
            {
                stream.WriteByte(0x81);
                stream.WriteByte((byte)length);
            }
            else
            {
                stream.WriteByte(0x82);
                stream.WriteByte((byte)((length >> 8) & 0xFF));
                stream.WriteByte((byte)(length & 0xFF));
            }
        }
    }
}
