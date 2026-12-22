use crate::net::varint_codec::{prepend_varint32, try_read_varint32_frame};
use aes::cipher::block_padding::Pkcs7;
use aes::cipher::{BlockDecryptMut, BlockEncryptMut, KeyInit};
use aes::Aes128;
use rand::RngCore;
use rsa::pkcs8::DecodePublicKey;
use rsa::{Pkcs1v15Encrypt, RsaPublicKey};

type Aes128EcbEncryptor = ecb::Encryptor<Aes128>;
type Aes128EcbDecryptor = ecb::Decryptor<Aes128>;

const MAX_FRAME_LENGTH: usize = 1024 * 1024;

/// 服务端混合加密会话（100% 兼容 SimpleKtActor CryptServerCodec & 前端 node-forge）：
/// 1. 首帧接收客户端 X.509 SPKI DER RSA 公钥 -> 随机生成 16 字节 AES-128 密钥
///    并以 RSA/ECB/PKCS1Padding 加密回写；
/// 2. 握手完成后全部上下行业务帧均使用 AES-128-ECB-PKCS7（与 PKCS5 字节级等价）加解密并带 varint32 前缀。
pub struct CryptSession {
    aes_key: Option<[u8; 16]>,
    receive_buffer: Vec<u8>,
}

impl CryptSession {
    pub fn new() -> Self {
        Self {
            aes_key: None,
            receive_buffer: Vec::new(),
        }
    }

    pub fn is_handshake_done(&self) -> bool {
        self.aes_key.is_some()
    }

    pub fn feed_chunk(&mut self, chunkBytes: &[u8]) -> Result<(Option<Vec<u8>>, Vec<Vec<u8>>), String> {
        self.receive_buffer.extend_from_slice(chunkBytes);
        let mut handshakeReply: Option<Vec<u8>> = None;
        let mut decodedPayloads = Vec::new();

        while let Some((frameBytes, consumedBytes)) =
            try_read_varint32_frame(&self.receive_buffer, MAX_FRAME_LENGTH)?
        {
            self.receive_buffer.drain(0..consumedBytes);
            if self.aes_key.is_none() {
                let publicKey = RsaPublicKey::from_public_key_der(&frameBytes)
                    .map_err(|parseError| format!("解析客户端 RSA 公钥失败: {parseError}"))?;
                let mut aesKey = [0u8; 16];
                let mut randomGenerator = rand::thread_rng();
                randomGenerator.fill_bytes(&mut aesKey);
                let encryptedKeyBytes = publicKey
                    .encrypt(&mut randomGenerator, Pkcs1v15Encrypt, &aesKey)
                    .map_err(|encryptError| format!("RSA 加密 AES 密钥失败: {encryptError}"))?;
                self.aes_key = Some(aesKey);
                handshakeReply = Some(prepend_varint32(&encryptedKeyBytes));
            } else {
                let plainBytes = self.decrypt_payload(&frameBytes)?;
                decodedPayloads.push(plainBytes);
            }
        }

        Ok((handshakeReply, decodedPayloads))
    }

    pub fn encode_frame(&self, plainBytes: &[u8]) -> Result<Vec<u8>, String> {
        let aesKey = self
            .aes_key
            .ok_or_else(|| "AES 密钥尚未握手完成".to_string())?;
        let encryptor = Aes128EcbEncryptor::new(&aesKey.into());
        let mut encryptBuffer = vec![0u8; plainBytes.len() + 16];
        encryptBuffer[..plainBytes.len()].copy_from_slice(plainBytes);
        let cipherSlice = encryptor
            .encrypt_padded_mut::<Pkcs7>(&mut encryptBuffer, plainBytes.len())
            .map_err(|encryptError| format!("AES 加密失败: {encryptError:?}"))?;
        Ok(prepend_varint32(cipherSlice))
    }

    fn decrypt_payload(&self, cipherBytes: &[u8]) -> Result<Vec<u8>, String> {
        let aesKey = self
            .aes_key
            .ok_or_else(|| "AES 密钥尚未握手完成".to_string())?;
        let decryptor = Aes128EcbDecryptor::new(&aesKey.into());
        let mut decryptBuffer = cipherBytes.to_vec();
        let plainSlice = decryptor
            .decrypt_padded_mut::<Pkcs7>(&mut decryptBuffer)
            .map_err(|decryptError| format!("AES 解密失败: {decryptError:?}"))?;
        Ok(plainSlice.to_vec())
    }
}

impl Default for CryptSession {
    fn default() -> Self {
        Self::new()
    }
}
