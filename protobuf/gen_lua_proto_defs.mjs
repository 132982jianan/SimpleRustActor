/**
 * 从 protobuf/client/*.proto 自动提取：
 * 1. 所有 enum 定义 -> ProtoDefs.<EnumName>
 * 2. 所有 MsgId -> "proto.<MessageName>" 映射表 -> ProtoDefs.MsgType
 * 供 Unity xLua NetClient 自动按 msgId 编解码，彻底消除业务代码中的 proto 字符串硬编码。
 */
import fs from 'node:fs'
import path from 'node:path'

const [protoDir, outLuaPath] = process.argv.slice(2)
if (!protoDir || !outLuaPath) {
  console.error('Usage: node gen_lua_proto_defs.mjs <proto_client_dir> <out_lua_path>')
  process.exit(1)
}

const files = fs
  .readdirSync(protoDir)
  .filter((f) => f.endsWith('.proto'))
  .sort()

/** @type {{ name: string, source: string, entries: { key: string, value: number, comment: string }[] }[]} */
const enums = []
/** @type {Set<string>} */
const messageNames = new Set()

for (const file of files) {
  const fullPath = path.join(protoDir, file)
  const raw = fs.readFileSync(fullPath, 'utf8')

  const enumRegex = /enum\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{([\s\S]*?)\}/g
  let match
  while ((match = enumRegex.exec(raw)) !== null) {
    const enumName = match[1]
    const body = match[2]
    const entries = []
    for (const line of body.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('option ')) continue
      const itemMatch = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(-?\d+)\s*;(?:\s*\/\/\s*(.*))?$/.exec(trimmed)
      if (itemMatch) {
        entries.push({
          key: itemMatch[1],
          value: Number(itemMatch[2]),
          comment: (itemMatch[3] || '').trim(),
        })
      }
    }
    enums.push({ name: enumName, source: file, entries })
  }

  const msgRegex = /^message\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{/gm
  while ((match = msgRegex.exec(raw)) !== null) {
    messageNames.add(match[1])
  }
}

const msgIdEnum = enums.find((e) => e.name === 'MsgId')
if (!msgIdEnum) {
  console.error('[protobuf] 未在 protobuf/client/*.proto 中找到 enum MsgId')
  process.exit(1)
}

/** @type {{ key: string, value: number, fullType: string }[]} */
const msgTypeMappings = []
for (const item of msgIdEnum.entries) {
  if (item.value === 0) continue
  const stripped = item.key.startsWith('Msg') ? item.key.slice(3) : item.key
  if (!messageNames.has(stripped)) {
    console.error(`[protobuf] MsgId.${item.key} 无法自动匹配到 message ${stripped}`)
    process.exit(1)
  }
  msgTypeMappings.push({
    key: item.key,
    value: item.value,
    fullType: `proto.${stripped}`,
  })
}

const lines = [
  '--[[',
  ' 功能：由 protobuf/导出协议.bat 自动生成的客户端协议常量与 MsgId -> Proto 类型映射总表（请勿手动修改）。',
  '      对应二进制描述符：Proto/game_proto.pb.bytes',
  '--]]',
  'local ProtoDefs = {}',
  '',
]

for (const e of enums) {
  lines.push(`-- 来源: ${e.source}`)
  lines.push(`ProtoDefs.${e.name} = {`)
  for (const item of e.entries) {
    const suffix = item.comment ? ` -- ${item.comment}` : ''
    lines.push(`    ${item.key} = ${item.value},${suffix}`)
  }
  lines.push('}')
  lines.push('')
}

lines.push('-- MsgId -> Protobuf 完整消息类型名映射表（供 NetClient 自动编解码，消除业务层字符串硬编码）')
lines.push('ProtoDefs.MsgType = {')
for (const m of msgTypeMappings) {
  lines.push(`    [${m.value}] = "${m.fullType}", -- ${m.key}`)
}
lines.push('}')
lines.push('')
lines.push('return ProtoDefs')
lines.push('')

fs.mkdirSync(path.dirname(outLuaPath), { recursive: true })
fs.writeFileSync(outLuaPath, lines.join('\n'), 'utf8')
console.log(
  `[protobuf] 生成 Lua 协议常量完成: ${outLuaPath} (${enums.length} 个枚举, ${msgTypeMappings.length} 条 MsgType 映射)`,
)
