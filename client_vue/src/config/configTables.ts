import { Tables, type GlobalConfig, type RankConfig, type ShopConfig } from './gen/schema'
import tbGlobalConfigJson from './json/tbglobalconfig.json'
import tbRankConfigJson from './json/tbrankconfig.json'
import tbShopConfigJson from './json/tbshopconfig.json'

const JSON_MAP: Record<string, unknown> = {
  tbglobalconfig: tbGlobalConfigJson,
  tbrankconfig: tbRankConfigJson,
  tbshopconfig: tbShopConfigJson,
}

/**
 * 基于 Luban 导出的 TS Schema + JSON 数据构造只读前端配置表容器。
 */
export const configTables = new Tables((file: string) => {
  const data = JSON_MAP[file]
  if (!data) {
    throw new Error(`未找到前端 Luban 配置表数据: ${file}`)
  }
  return data
})

export const globalConfig: GlobalConfig = configTables.TbGlobalConfig.getData()

export function getRankConfigList(): RankConfig[] {
  return configTables.TbRankConfig.getDataList()
}

export function getRankConfig(rankId: number): RankConfig | undefined {
  return configTables.TbRankConfig.get(rankId)
}

export function getShopConfigList(): ShopConfig[] {
  return [...configTables.TbShopConfig.getDataList()].sort((a, b) => a.sortOrder - b.sortOrder)
}

export function getShopConfig(shopId: number): ShopConfig | undefined {
  return configTables.TbShopConfig.get(shopId)
}

export function getFreeShopBeans(): number {
  const freeItem = getShopConfigList().find((item) => item.priceFen === 0)
  return freeItem?.beans ?? 200
}
