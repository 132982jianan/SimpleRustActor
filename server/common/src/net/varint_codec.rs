/// Protobuf varint32 长度前缀编码与防黏包/拆包解析（与 Netty ProtobufVarint32 100% 字节级兼容）
pub fn prepend_varint32(bodyBytes: &[u8]) -> Vec<u8> {
    let mut headerBytes = Vec::with_capacity(5);
    let mut remainingLength = bodyBytes.len() as u32;
    loop {
        if (remainingLength & !0x7f) == 0 {
            headerBytes.push(remainingLength as u8);
            break;
        }
        headerBytes.push(((remainingLength & 0x7f) | 0x80) as u8);
        remainingLength >>= 7;
    }
    let mut outputBytes = Vec::with_capacity(headerBytes.len() + bodyBytes.len());
    outputBytes.extend_from_slice(&headerBytes);
    outputBytes.extend_from_slice(bodyBytes);
    outputBytes
}

/// 尝试从缓冲区头部读取一帧 varint32 长度前缀数据。
/// 若数据完整则返回 `Ok(Some((frameBodyBytes, consumedBytes)))`；
/// 若尚不完整返回 `Ok(None)`；若头超过 5 字节或单帧超大返回 `Err`。
pub fn try_read_varint32_frame(
    bufferBytes: &[u8],
    maxFrameLength: usize,
) -> Result<Option<(Vec<u8>, usize)>, String> {
    let mut frameLength: u32 = 0;
    let mut bitShift: u32 = 0;
    let headerScanLimit = bufferBytes.len().min(5);
    for byteIndex in 0..headerScanLimit {
        let currentByte = bufferBytes[byteIndex];
        frameLength |= ((currentByte & 0x7f) as u32) << bitShift;
        if (currentByte & 0x80) == 0 {
            let headerLength = byteIndex + 1;
            let bodyLength = frameLength as usize;
            if bodyLength > maxFrameLength {
                return Err(format!("帧长度超出上限: {bodyLength} > {maxFrameLength}"));
            }
            let totalLength = headerLength + bodyLength;
            if bufferBytes.len() < totalLength {
                return Ok(None);
            }
            return Ok(Some((
                bufferBytes[headerLength..totalLength].to_vec(),
                totalLength,
            )));
        }
        bitShift += 7;
    }
    if bufferBytes.len() >= 5 {
        return Err("非法的 varint32 长度前缀".to_string());
    }
    Ok(None)
}
