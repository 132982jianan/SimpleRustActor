/**
 * Cocos resources 目录相对路径与系统字体常量总表。
 */
export const ResPathConst = {
    ConfigDir: 'config',
    PrefabDirPrefix: 'prefabs/',

    // 精灵资源（resources/ui/*.png 下的 spriteFrame 子资源）
    SpriteWhiteSquare: 'ui/WhiteSquare/spriteFrame',
    SpriteRoundedRect: 'ui/RoundedRect12/spriteFrame',
    SpriteRoundedPill: 'ui/RoundedPill/spriteFrame',
    SpriteStoneBlack: 'ui/StoneBlack/spriteFrame',
    SpriteStoneWhite: 'ui/StoneWhite/spriteFrame',
    SpriteLastMoveDot: 'ui/LastMoveDot/spriteFrame',
    SpriteGobanBoard: 'ui/GobanBoard15/spriteFrame',

    // 默认中文字体族（系统动态渲染，无需超大 TTF 入库）
    FontFamilyDefault: 'Microsoft YaHei',
} as const;
