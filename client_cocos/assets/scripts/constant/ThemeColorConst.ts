import { Color } from 'cc';

/**
 * 「清风棋亭」视觉配色常量总表（1:1 提取自 client_vue/src/style.css 与 client_unity_xlua）。
 */
export const ThemeColorHexConst = {
    // 背景与容器
    BgDeepSlate: '#0F172A',
    BgSlateDark: '#1E293B',
    BgSlateCard: '#1B273A',
    BgSlateHover: '#28364F',
    BgInput: '#0F172A',
    BgBorder: '#334155',

    // 强调色
    AccentGold: '#F59E0B',
    AccentGoldLight: '#FBBF24',
    AccentGoldBorder: '#B47B1B',
    SelectedCardAmber: '#523B1B',
    AccentJade: '#34D399',
    AccentJadeDark: '#059669',
    AccentBlue: '#38BDF8',
    DangerRed: '#EF4444',
    DangerRedDark: '#DC2626',
    DangerRedLight: '#F87171',

    // 文本色
    TextPrimary: '#F1F5F9',
    TextSecondary: '#CBD5E1',
    TextMuted: '#94A3B8',
    TextDarkOnGold: '#111827',

    // 五子棋棋盘与棋子
    BoardWood: '#E5B974',
    BoardGrid: '#5B3B14',
    BoardStar: '#4B2F0E',
    StoneBlack: '#18181B',
    StoneWhite: '#F8FAFC',

    // Toast 三态配色
    ToastInfoBg: '#1E3A5F',
    ToastOkBg: '#065F46',
    ToastErrorBg: '#7F1D1D',

    // 按钮禁用态
    ButtonDisabledBg: '#475569',
} as const;

export function hexColor(hex: string, alpha = 255): Color {
    const clean = hex.startsWith('#') ? hex.slice(1) : hex;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return new Color(r, g, b, alpha);
}
