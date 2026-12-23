/**
 * 网络接入、加密协议参数与客户端业务定时周期常量总表（消除时间/网络魔法数值）。
 */
export const NetConst = {
    // Portal 默认寻址与 WS 路径
    DefaultPortalUrl: 'http://127.0.0.1:20000',
    PortalGamePath: '/game',
    GameWsPath: '/ws',
    WsScheme: 'ws://',

    // 超时与周期（毫秒 / 秒）
    HttpTimeoutMs: 8000,
    WsConnectTimeoutMs: 10000,
    HeartbeatIntervalSec: 10,
    ClockRefreshIntervalSec: 1,
    ReplayAutoPlayIntervalSec: 0.6,
    ToastDurationSec: 3.6,

    // 加密握手与分帧参数（与服务端 CryptSession 字节级对齐）
    RsaKeyBits: 1024,
    RsaPublicExponent: 0x10001,
    AesKeyByteLength: 16,
    AesBlockByteLength: 16,
    VarintMaxHeaderBytes: 5,

    // 逻辑时钟时区（Asia/Shanghai UTC+8）
    ShanghaiUtcOffsetMs: 8 * 3600 * 1000,

    // 默认棋手昵称前缀与回退默认值
    DefaultAccountPrefix: '棋客_',
    DefaultNicknameFallback: '棋手',
    DefaultOpponentFallback: '对手',
    DefaultFreeBeansFallback: 200,
    DefaultRankLimitFallback: 50,
    DefaultShopIconKey: 'bowl',
    DesignWidth: 1280,
    DesignHeight: 720,
} as const;
