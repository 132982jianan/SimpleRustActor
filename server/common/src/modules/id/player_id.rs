/// 玩家 ID 分区编码器（与 SimpleKtActor PlayerId 公式 100% 一致）
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub struct PlayerId(pub i64);

impl PlayerId {
    pub const HEADER: i64 = 10_123_456_789;
    pub const ROBOT_MAX: i64 = 26_000;
    pub const SEQ_BITS: u32 = 28;
    pub const SEQ_MASK: i64 = (1i64 << Self::SEQ_BITS) - 1;

    pub fn gen_player_id(seq: i64, area: i32) -> Self {
        assert!(
            area >= 0 && seq >= 1 && seq <= (Self::SEQ_MASK - Self::ROBOT_MAX),
            "PlayerId 参数越界: seq={seq}, area={area}"
        );
        Self(Self::HEADER + ((area as i64) << Self::SEQ_BITS) + Self::ROBOT_MAX + seq)
    }

    pub fn raw(&self) -> i64 {
        self.0
    }
}
