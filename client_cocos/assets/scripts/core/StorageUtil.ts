import { sys } from 'cc';

/**
 * 本地持久化访问封装（基于 Cocos sys.localStorage，容错处理隐私模式异常）。
 */
export class StorageUtil {
    /** 从本地存储安全读取字符串值，不存在或异常时返回默认值 */
    public static getString(key: string, fallback = ''): string {
        try {
            // 1. 从 localStorage 读取对应键值并在空值时回退 fallback
            const val = sys.localStorage.getItem(key);
            return val === null || val === undefined ? fallback : val;
        } catch {
            // 2. 捕获隐私模式或受限存储异常并返回兜底值
            return fallback;
        }
    }

    /** 将字符串值安全写入本地存储（受限环境异常静默忽略） */
    public static setString(key: string, value: string): void {
        try {
            // 1. 写入键值到本地持久化存储
            sys.localStorage.setItem(key, value);
        } catch {
            // 2. 忽略隐私模式或配额受限引发的存储异常
        }
    }
}
