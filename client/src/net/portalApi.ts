interface GameAddressResponse {
  ip?: string
  port?: number
}

export async function fetchGameWsUrl(portalBaseUrl = ''): Promise<string> {
  const base = portalBaseUrl.trim().replace(/\/+$/, '')
  const url = base ? `${base}/game` : '/game'
  const response = await fetch(url, { method: 'GET', cache: 'no-store' })
  if (!response.ok) {
    throw new Error(`请求 Portal 失败: HTTP ${response.status}`)
  }
  const { ip, port } = (await response.json()) as GameAddressResponse
  if (!ip || !port) {
    throw new Error('集群尚未就绪（Portal 未返回可用 Game 节点）')
  }
  const host = ip.includes(':') && !ip.startsWith('[') ? `[${ip}]` : ip
  return `ws://${host}:${port}/ws`
}
