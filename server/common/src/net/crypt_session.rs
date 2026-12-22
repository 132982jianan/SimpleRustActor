use crate::net::varint_codec::{prepend_varint32, try_read_varint32_frame};
use aes::cipher::block_padding::Pkcs7;
use aes::cipher::{BlockDecryptMut, BlockEncryptMut, KeyInit};
use aes::Aes128;
use rand::RngCore;
use rsa::pkcs8::DecodePublicKey;
use rsa::{Pkcs1v15Encrypt, RsaPublicKey};

type Aes128EcbEnc = ecb::Encryptor<Aes128>;
type Aes128EcbDec = ecb::Decryptor<Aes128>;

const MAX_FRAME_LEN: usize = 1024 * 1024;

/// 服务端混合加密会话（100% 兼容 SimpleKtActor CryptServerCodec & 前端 node-forge）：
/// 1. 首帧接收客户端 X.509 SPKI DER RSA 公钥 -> 随机生成 16 字节 AES-128 密钥
///    并以 RSA/ECB/PKCS1Padding 加密回写；
/// 2. 握手完成后全部上下行业务帧均使用 AES-128-ECB-PKCS7（与 PKCS5 字节级等价）加解密并带 varint32 前缀。
pub struct CryptSession {
    aes_key: Option<[u8; 16]>,
    recv_buf: Vec<u8>,
}

impl CryptSession {
    pub fn new() -> Self {
        Self {
            aes_key: None,
            recv_buf: Vec::new(),
        }
    }

    pub fn is_handshake_done(&self) -> bool {
        self.aes_key.is_some()
    }

    pub fn feed_chunk(&mut self, chunk: &[u8]) -> Result<(Option<Vec<u8>>, Vec<Vec<u8>>), String> {
        self.recv_buf.extend_from_slice(chunk);
        let mut handshake_reply: Option<Vec<u8>> = None;
        let mut payloads = Vec::new();

        while let Some((frame, consumed)) = try_read_varint32_frame(&self.recv_buf, MAX_FRAME_LEN)? {
            self.recv_buf.drain(0..consumed);
            if self.aes_key.is_none() {
                let pub_key = RsaPublicKey::from_public_key_der(&frame)
                    .map_err(|e| format!("解析客户端 RSA 公钥失败: {e}"))?;
                let mut key = [0u8; 16];
                let mut rng = rand::thread_rng();
                rng.fill_bytes(&mut key);
                let encrypted_key = pub_key
                    .encrypt(&mut rng, Pkcs1v15Encrypt, &key)
                    .map_err(|e| format!("RSA 加密 AES 密钥失败: {e}"))?;
                self.aes_key = Some(key);
                handshake_reply = Some(prepend_varint32(&encrypted_key));
            } else {
                let plain = self.decrypt_payload(&frame)?;
                payloads.push(plain);
            }
        }

        Ok((handshake_reply, payloads))
    }

    pub fn encode_frame(&self, plain: &[u8]) -> Result<Vec<u8>, String> {
        let key = self.aes_key.ok_or_else(|| "AES 密钥尚未握手完成".to_string())?;
        let enc = Aes128EcbEnc::new(&key.into());
        let mut buf = vec![0u8; plain.len() + 16];
        buf[..plain.len()].copy_from_slice(plain);
        let cipher_slice = enc
            .encrypt_padded_mut::<Pkcs7>(&mut buf, plain.len())
            .map_err(|e| format!("AES 加密失败: {e:?}"))?;
        Ok(prepend_varint32(cipher_slice))
    }

    fn decrypt_payload(&self, cipher: &[u8]) -> Result<Vec<u8>, String> {
        let key = self.aes_key.ok_or_else(|| "AES 密钥尚未握手完成".to_string())?;
        let dec = Aes128EcbDec::new(&key.into());
        let mut buf = cipher.to_vec();
        let plain_slice = dec
            .decrypt_padded_mut::<Pkcs7>(&mut buf)
            .map_err(|e| format!("AES 解密失败: {e:?}"))?;
        Ok(plain_slice.to_vec())
    }
}

impl Default for CryptSession {
    fn default() -> Self {
        Self::new()
    }
}
