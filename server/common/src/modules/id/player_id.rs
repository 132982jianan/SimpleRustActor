/// 玩家 ID 分区编码器（与 SimpleKtActor PlayerId 公式 100% 一致）
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct PlayerId(pub i64);

impl PlayerId {
    pub const HEADER: i64 = 10_123_456_789;
    pub const ROBOT_MAX: i64 = 26_000;
    pub const SEQ_BITS: u32 = 28;
    pub const SEQ_MASK: i64 = (1i64 << Self::SEQ_BITS) - 1;

    pub fn gen_player_id(sequenceValue: i64, areaCode: i32) -> Self {
        assert!(
            areaCode >= 0 && sequenceValue >= 1 && sequenceValue <= (Self::SEQ_MASK - Self::ROBOT_MAX),
            "PlayerId 参数越界: sequenceValue={sequenceValue}, areaCode={areaCode}"
        );
        Self(
            Self::HEADER
                + ((areaCode as i64) << Self::SEQ_BITS)
                + Self::ROBOT_MAX
                + sequenceValue,
        )
    }

    pub fn raw(&self) -> i64 {
        self.0
    }
}
