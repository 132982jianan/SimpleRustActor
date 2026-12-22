/// Protobuf varint32 长度前缀编码与防黏包/拆包解析（与 Netty ProtobufVarint32 100% 字节级兼容）
pub fn prepend_varint32(body: &[u8]) -> Vec<u8> {
    let mut header = Vec::with_capacity(5);
    let mut value = body.len() as u32;
    loop {
        if (value & !0x7f) == 0 {
            header.push(value as u8);
            break;
        }
        header.push(((value & 0x7f) | 0x80) as u8);
        value >>= 7;
    }
    let mut out = Vec::with_capacity(header.len() + body.len());
    out.extend_from_slice(&header);
    out.extend_from_slice(body);
    out
}

/// 尝试从缓冲区头部读取一帧 varint32 长度前缀数据。
/// 若数据完整则返回 `Ok(Some((frame_body, consumed_bytes)))`；
/// 若尚不完整返回 `Ok(None)`；若头超过 5 字节或单帧超大返回 `Err`。
pub fn try_read_varint32_frame(buf: &[u8], max_frame_len: usize) -> Result<Option<(Vec<u8>, usize)>, String> {
    let mut length: u32 = 0;
    let mut shift: u32 = 0;
    let limit = buf.len().min(5);
    for i in 0..limit {
        let b = buf[i];
        length |= ((b & 0x7f) as u32) << shift;
        if (b & 0x80) == 0 {
            let header_len = i + 1;
            let body_len = length as usize;
            if body_len > max_frame_len {
                return Err(format!("帧长度超出上限: {body_len} > {max_frame_len}"));
            }
            let total = header_len + body_len;
            if buf.len() < total {
                return Ok(None);
            }
            return Ok(Some((buf[header_len..total].to_vec(), total)));
        }
        shift += 7;
    }
    if buf.len() >= 5 {
        return Err("非法的 varint32 长度前缀".to_string());
    }
    Ok(None)
}
