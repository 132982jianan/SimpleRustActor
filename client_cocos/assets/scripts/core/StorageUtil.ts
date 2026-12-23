import { sys } from 'cc';

/**
 * 本地持久化访问封装（基于 Cocos sys.localStorage，容错处理隐私模式异常）。
 */
export class StorageUtil {
    public static getString(key: string, fallback = ''): string {
        try {
            const val = sys.localStorage.getItem(key);
            return val === null || val === undefined ? fallback : val;
        } catch {
            return fallback;
        }
    }

    public static setString(key: string, value: string): void {
        try {
            sys.localStorage.setItem(key, value);
        } catch {
            // 忽略受限环境存储异常
        }
    }
}
