use std::sync::atomic::{AtomicU64, Ordering};

/// 内存 64 位分布式发号器（`[10bit group | 41bit ts | 12bit seq]`，零 DB 往返）
pub struct IdGroup {
    counter: AtomicU64,
}

impl IdGroup {
    const GROUP_BITS: u32 = 10;
    const TIME_BITS: u32 = 41;
    const SEQ_BITS: u32 = 12;

    const GROUP_MASK: u64 = (1u64 << Self::GROUP_BITS) - 1;
    const TIME_MASK: u64 = (1u64 << Self::TIME_BITS) - 1;
    const SEQ_MASK: u64 = (1u64 << Self::SEQ_BITS) - 1;

    const GROUP_SHIFT: u32 = Self::TIME_BITS + Self::SEQ_BITS;
    const TIME_SHIFT: u32 = Self::SEQ_BITS;

    pub fn new(groupIndex: i32) -> Self {
        assert!(
            (0..1024).contains(&groupIndex),
            "IdGroup 分组号超出范围(0..1023): {groupIndex}"
        );
        let nowMillis = chrono::Utc::now().timestamp_millis().max(0) as u64;
        let initialId = (((groupIndex as u64) & Self::GROUP_MASK) << Self::GROUP_SHIFT)
            | ((nowMillis & Self::TIME_MASK) << Self::TIME_SHIFT)
            | (0u64 & Self::SEQ_MASK);
        Self {
            counter: AtomicU64::new(initialId),
        }
    }

    pub fn gen_id(&self) -> i64 {
        (self.counter.fetch_add(1, Ordering::Relaxed) + 1) as i64
    }
}
