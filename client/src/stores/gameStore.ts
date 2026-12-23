import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { proto } from '../proto/game_proto'
import { GameSocket } from '../net/gameSocket'
import { fetchGameWsUrl } from '../net/portalApi'
import { errorText } from '../net/errorText'
import { getRankConfig, getShopConfig, globalConfig } from '../config/configTables'

export type ScreenMode = 'login' | 'lobby' | 'room'

const M = proto.MsgId
const E = proto.ErrorCode

function toNum(v: number | { toString(): string } | null | undefined): number {
  if (v == null) return 0
  return typeof v === 'number' ? v : Number(v.toString())
}

export interface PlayerBriefView {
  playerId: number
  nickname: string
  score: number
  beans: number
  online: boolean
  wins: number
  losses: number
  draws: number
  sectorId: number
}

export interface RoomSeatView {
  playerId: number
  nickname: string
  score: number
  beans: number
  color: number
  online: boolean
}

export interface ChatMsgView {
  msgUid: number
  senderId: number
  senderName: string
  content: string
  timestamp: number
}

export interface ShopItemView {
  shopId: number
  name: string
  priceFen: number
  beans: number
  dailyLimit: number
  purchased: number
  iconKey: string
}

export interface RankEntryView {
  rank: number
  playerId: number
  nickname: string
  score: number
}

export interface ReplaySummaryView {
  replayId: number
  endedAt: number
  expiresAt: number
  players: { playerId: number; nickname: string; color: number }[]
  winner: number
  reason: number
  moveCount: number
  boardSize: number
}

export interface ReplayActionView {
  kind: number
  color: number
  x: number
  y: number
}

export interface GameOverView {
  roomId: number
  winnerColor: number
  winnerPlayerId: number
  reason: number
  details: {
    playerId: number
    nickname: string
    color: number
    beansDelta: number
    newBeans: number
    scoreDelta: number
    newScore: number
  }[]
}

function parseBrief(b?: proto.IPlayerBrief | null): PlayerBriefView {
  return {
    playerId: toNum(b?.playerId),
    nickname: b?.nickname || '棋手',
    score: b?.score ?? globalConfig.initScore,
    beans: toNum(b?.beans),
    online: b?.online ?? true,
    wins: b?.gomokuStats?.wins ?? 0,
    losses: b?.gomokuStats?.losses ?? 0,
    draws: b?.gomokuStats?.draws ?? 0,
    sectorId: b?.sectorId ?? globalConfig.defaultSectorId,
  }
}

export const useGameStore = defineStore('game', () => {
  const socket = new GameSocket()
  const screen = ref<ScreenMode>('login')
  const loading = ref(false)
  const toast = ref('')
  const toastKind = ref<'info' | 'error' | 'ok'>('info')
  let toastTimer: number | null = null

  const portalUrl = ref('')
  const loginName = ref('')
  const player = ref<PlayerBriefView | null>(null)
  const serverTimeOffset = ref(0)
  const clockNow = ref(Date.now())

  // 匹配状态
  const matching = ref(false)
  const queueSize = ref(0)

  // 五子棋房间状态
  const roomId = ref(0)
  const boardSize = ref(globalConfig.boardSize)
  const board = ref<number[]>(Array(globalConfig.boardSize * globalConfig.boardSize).fill(0))
  const seats = ref<RoomSeatView[]>([])
  const currentTurn = ref<number>(proto.GomokuPieceColor.GomokuPieceBlack)
  const lastMove = ref<{ step: number; x: number; y: number; color: number } | null>(null)
  const totalSteps = ref(0)
  const roomFinished = ref(false)
  const pendingDrawOfferBy = ref(0)
  const incomingDrawFrom = ref<{ playerId: number; nickname: string } | null>(null)
  const roomChats = ref<ChatMsgView[]>([])
  const gameOver = ref<GameOverView | null>(null)

  // 弹窗与业务数据
  const activeModal = ref<'none' | 'shop' | 'rank' | 'replay'>('none')
  const shopDay = ref('')
  const shopItems = ref<ShopItemView[]>([])
  const rankType = ref<number>(proto.RankType.RankScore)
  const rankEntries = ref<RankEntryView[]>([])
  const myRank = ref(0)
  const myRankScore = ref(0)
  const replayList = ref<ReplaySummaryView[]>([])
  const currentReplaySummary = ref<ReplaySummaryView | null>(null)
  const currentReplayActions = ref<ReplayActionView[]>([])

  // 每秒驱动逻辑时钟展示
  window.setInterval(() => {
    clockNow.value = Date.now() + serverTimeOffset.value
  }, 1000)

  const logicalTimeText = computed(() => {
    const dt = new Date(clockNow.value)
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(dt)
  })

  const myColor = computed(() => {
    if (!player.value) return 0
    return seats.value.find((s) => s.playerId === player.value!.playerId)?.color ?? 0
  })

  const isMyTurn = computed(() => !roomFinished.value && myColor.value !== 0 && currentTurn.value === myColor.value)

  function showToast(msg: string, kind: 'info' | 'error' | 'ok' = 'info') {
    toast.value = msg
    toastKind.value = kind
    if (toastTimer !== null) clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => {
      toast.value = ''
    }, 3600)
  }

  function syncServerTime(serverMs: number) {
    if (serverMs > 0) {
      serverTimeOffset.value = serverMs - Date.now()
      clockNow.value = serverMs
    }
  }

  function applyShelf(shelf?: proto.IShopShelf | null) {
    if (!shelf) return
    shopDay.value = shelf.day || ''
    shopItems.value = (shelf.items || [])
      .map((i) => {
        const cfg = getShopConfig(i.shopId ?? 0)
        return {
          shopId: i.shopId ?? 0,
          name: i.name || cfg?.name || '',
          priceFen: i.priceFen ?? cfg?.priceFen ?? 0,
          beans: toNum(i.beans ?? cfg?.beans),
          dailyLimit: i.dailyLimit ?? cfg?.dailyLimit ?? 1,
          purchased: i.purchased ?? 0,
          iconKey: i.iconKey || cfg?.iconKey || 'bowl',
        }
      })
      .sort((a, b) => (getShopConfig(a.shopId)?.sortOrder ?? 0) - (getShopConfig(b.shopId)?.sortOrder ?? 0))
  }

  socket.onClose((reason) => {
    loading.value = false
    matching.value = false
    if (screen.value !== 'login') {
      screen.value = 'login'
      showToast(`连接已断开：${reason}`, 'error')
    }
  })

  socket.onMessage((msgId, body) => {
    switch (msgId) {
      case M.MsgHeartBeatResp: {
        const resp = proto.HeartBeatResp.decode(body)
        syncServerTime(toNum(resp.serverTime))
        break
      }
      case M.MsgAccountFailPush: {
        const push = proto.AccountFailPush.decode(body)
        loading.value = false
        showToast(push.message || errorText(push.code), 'error')
        socket.disconnect()
        break
      }
      case M.MsgAccountLogoutPush: {
        const push = proto.AccountLogoutPush.decode(body)
        screen.value = 'login'
        matching.value = false
        showToast(push.message || '账号已登出', 'error')
        socket.disconnect()
        break
      }
      case M.MsgAccountLoginResp: {
        const req = proto.SectorListReq.encode(proto.SectorListReq.create({})).finish()
        socket.send(M.MsgSectorListReq, req)
        break
      }
      case M.MsgSectorListResp: {
        const resp = proto.SectorListResp.decode(body)
        const sectorId = resp.sectors?.[0]?.sectorId ?? globalConfig.defaultSectorId
        const req = proto.PlayerLoginReq.encode(proto.PlayerLoginReq.create({ sectorId })).finish()
        socket.send(M.MsgPlayerLoginReq, req)
        break
      }
      case M.MsgPlayerLoginResp: {
        const resp = proto.PlayerLoginResp.decode(body)
        if (resp.code !== E.ErrOk) {
          loading.value = false
          showToast(errorText(resp.code), 'error')
          return
        }
        player.value = parseBrief(resp.player)
        syncServerTime(toNum(resp.serverTime))
        break
      }
      case M.MsgPlayerLoginFinishPush: {
        const push = proto.PlayerLoginFinishPush.decode(body)
        loading.value = false
        if (push.inRoom && toNum(push.roomId) > 0) {
          roomId.value = toNum(push.roomId)
          screen.value = 'room'
          showToast('检测到未结束五子棋对局，已自动重连恢复棋盘', 'ok')
        } else {
          screen.value = 'lobby'
          showToast('欢迎来到清风棋亭！', 'ok')
        }
        break
      }
      case M.MsgPlayerInfoPush: {
        const push = proto.PlayerInfoPush.decode(body)
        if (push.player) player.value = parseBrief(push.player)
        break
      }
      case M.MsgGameTimeSyncPush: {
        const push = proto.GameTimeSyncPush.decode(body)
        syncServerTime(toNum(push.serverTime))
        showToast('服务端逻辑时钟已同步更新', 'info')
        break
      }
      case M.MsgPlayerDayChangedPush: {
        const push = proto.PlayerDayChangedPush.decode(body)
        syncServerTime(toNum(push.serverTime))
        if (push.player) player.value = parseBrief(push.player)
        showToast('已跨入新的逻辑业务日，每日商城额度已刷新', 'info')
        break
      }
      case M.MsgShopShelfPush: {
        const push = proto.ShopShelfPush.decode(body)
        applyShelf(push.shelf)
        break
      }
      case M.MsgShopListResp: {
        const resp = proto.ShopListResp.decode(body)
        if (resp.code === E.ErrOk) applyShelf(resp.shelf)
        else showToast(errorText(resp.code), 'error')
        break
      }
      case M.MsgShopBuyResp: {
        const resp = proto.ShopBuyResp.decode(body)
        applyShelf(resp.shelf)
        if (resp.code === E.ErrOk) {
          showToast(`领取/购买成功！到账 +${toNum(resp.addedBeans)} 欢乐豆`, 'ok')
        } else {
          showToast(errorText(resp.code), 'error')
        }
        break
      }
      case M.MsgRankListResp: {
        const resp = proto.RankListResp.decode(body)
        if (resp.code !== E.ErrOk) {
          showToast(errorText(resp.code), 'error')
          return
        }
        rankType.value = resp.rankType ?? proto.RankType.RankScore
        rankEntries.value = (resp.entries || []).map((e) => ({
          rank: e.rank ?? 0,
          playerId: toNum(e.playerId),
          nickname: e.nickname || '',
          score: toNum(e.score),
        }))
        myRank.value = resp.myRank ?? 0
        myRankScore.value = toNum(resp.myScore)
        break
      }
      case M.MsgGomokuMatchStartResp: {
        const resp = proto.GomokuMatchStartResp.decode(body)
        if (resp.code === E.ErrOk) {
          matching.value = true
          queueSize.value = resp.queueSize ?? 1
          if (player.value) player.value.beans = toNum(resp.remainBeans)
          showToast('已加入五子棋匹配队列，等待对手...', 'info')
        } else {
          matching.value = false
          showToast(errorText(resp.code), 'error')
        }
        break
      }
      case M.MsgGomokuMatchCancelResp: {
        const resp = proto.GomokuMatchCancelResp.decode(body)
        matching.value = false
        if (resp.code === E.ErrOk) {
          if (player.value) player.value.beans = toNum(resp.remainBeans)
          showToast('已取消匹配，入场豆已全额退还', 'ok')
        } else {
          showToast(errorText(resp.code), 'error')
        }
        break
      }
      case M.MsgGomokuMatchSuccessPush: {
        const push = proto.GomokuMatchSuccessPush.decode(body)
        matching.value = false
        roomId.value = toNum(push.roomId)
        gameOver.value = null
        incomingDrawFrom.value = null
        activeModal.value = 'none'
        screen.value = 'room'
        showToast(`匹配成功！对手：${push.opponentName}`, 'ok')
        break
      }
      case M.MsgGomokuRoomSnapshotPush: {
        const snap = proto.GomokuRoomSnapshotPush.decode(body)
        roomId.value = toNum(snap.roomId)
        board.value = Array.from(snap.board || [])
        boardSize.value = Math.round(Math.sqrt(board.value.length)) || globalConfig.boardSize
        seats.value = (snap.players || []).map((p) => ({
          playerId: toNum(p.brief?.playerId),
          nickname: p.brief?.nickname || '棋手',
          score: p.brief?.score ?? globalConfig.initScore,
          beans: toNum(p.brief?.beans),
          color: p.color ?? 0,
          online: p.online ?? true,
        }))
        currentTurn.value = snap.currentTurn ?? proto.GomokuPieceColor.GomokuPieceBlack
        lastMove.value = snap.lastMove
          ? {
              step: snap.lastMove.step ?? 0,
              x: snap.lastMove.x ?? 0,
              y: snap.lastMove.y ?? 0,
              color: snap.lastMove.color ?? 0,
            }
          : null
        totalSteps.value = snap.totalSteps ?? 0
        roomFinished.value = snap.finished ?? false
        pendingDrawOfferBy.value = toNum(snap.pendingDrawOfferBy)
        if (pendingDrawOfferBy.value && player.value && pendingDrawOfferBy.value !== player.value.playerId) {
          const opp = seats.value.find((s) => s.playerId === pendingDrawOfferBy.value)
          incomingDrawFrom.value = {
            playerId: pendingDrawOfferBy.value,
            nickname: opp?.nickname || '对手',
          }
        } else {
          incomingDrawFrom.value = null
        }
        roomChats.value = (snap.recentChats || []).map((c) => ({
          msgUid: toNum(c.msgUid),
          senderId: toNum(c.senderId),
          senderName: c.senderName || '',
          content: c.content || '',
          timestamp: toNum(c.timestamp),
        }))
        screen.value = 'room'
        break
      }
      case M.MsgGomokuMoveResp: {
        const resp = proto.GomokuMoveResp.decode(body)
        if (resp.code !== E.ErrOk) showToast(errorText(resp.code), 'error')
        break
      }
      case M.MsgGomokuMovePush: {
        const push = proto.GomokuMovePush.decode(body)
        if (push.move) {
          const x = push.move.x ?? 0
          const y = push.move.y ?? 0
          const color = push.move.color ?? 0
          const idx = y * boardSize.value + x
          const nextBoard = board.value.slice()
          nextBoard[idx] = color
          board.value = nextBoard
          lastMove.value = { step: push.move.step ?? 0, x, y, color }
          totalSteps.value = push.move.step ?? totalSteps.value + 1
        }
        currentTurn.value = push.nextTurn ?? 0
        pendingDrawOfferBy.value = 0
        incomingDrawFrom.value = null
        break
      }
      case M.MsgGomokuResignResp: {
        const resp = proto.GomokuResignResp.decode(body)
        if (resp.code !== E.ErrOk) showToast(errorText(resp.code), 'error')
        break
      }
      case M.MsgGomokuDrawOfferResp: {
        const resp = proto.GomokuDrawOfferResp.decode(body)
        if (resp.code === E.ErrOk) {
          pendingDrawOfferBy.value = player.value?.playerId ?? 0
          showToast('求和请求已发出，等待对手回应...', 'info')
        } else {
          showToast(errorText(resp.code), 'error')
        }
        break
      }
      case M.MsgGomokuDrawOfferPush: {
        const push = proto.GomokuDrawOfferPush.decode(body)
        pendingDrawOfferBy.value = toNum(push.fromPlayerId)
        incomingDrawFrom.value = {
          playerId: toNum(push.fromPlayerId),
          nickname: push.fromNickname || '对手',
        }
        break
      }
      case M.MsgGomokuDrawRespondResp: {
        const resp = proto.GomokuDrawRespondResp.decode(body)
        if (resp.code !== E.ErrOk) showToast(errorText(resp.code), 'error')
        break
      }
      case M.MsgGomokuDrawResultPush: {
        const push = proto.GomokuDrawResultPush.decode(body)
        pendingDrawOfferBy.value = 0
        incomingDrawFrom.value = null
        showToast(push.accepted ? '双方协议和棋！' : '对手拒绝了求和请求，对局继续', push.accepted ? 'ok' : 'info')
        break
      }
      case M.MsgGomokuPlayerStatusPush: {
        const push = proto.GomokuPlayerStatusPush.decode(body)
        const pid = toNum(push.playerId)
        seats.value = seats.value.map((s) => (s.playerId === pid ? { ...s, online: !!push.online } : s))
        showToast(push.online ? '对手已重连回到棋局' : '对手暂时离线（对局保留，等待重连）', 'info')
        break
      }
      case M.MsgGomokuGameOverPush: {
        const push = proto.GomokuGameOverPush.decode(body)
        roomFinished.value = true
        pendingDrawOfferBy.value = 0
        incomingDrawFrom.value = null
        gameOver.value = {
          roomId: toNum(push.roomId),
          winnerColor: push.winnerColor ?? 0,
          winnerPlayerId: toNum(push.winnerPlayerId),
          reason: push.reason ?? 0,
          details: (push.details || []).map((d) => ({
            playerId: toNum(d.playerId),
            nickname: d.nickname || '',
            color: d.color ?? 0,
            beansDelta: toNum(d.beansDelta),
            newBeans: toNum(d.newBeans),
            scoreDelta: d.scoreDelta ?? 0,
            newScore: d.newScore ?? globalConfig.initScore,
          })),
        }
        break
      }
      case M.MsgChatSendResp: {
        const resp = proto.ChatSendResp.decode(body)
        if (resp.code !== E.ErrOk) showToast(errorText(resp.code), 'error')
        break
      }
      case M.MsgChatMessagePush: {
        const push = proto.ChatMessagePush.decode(body)
        if (push.message) {
          const keepCount = Math.max(1, globalConfig.chatHistoryLimit) - 1
          roomChats.value = [
            ...roomChats.value.slice(-keepCount),
            {
              msgUid: toNum(push.message.msgUid),
              senderId: toNum(push.message.senderId),
              senderName: push.message.senderName || '',
              content: push.message.content || '',
              timestamp: toNum(push.message.timestamp),
            },
          ]
        }
        break
      }
      case M.MsgGomokuReplayListResp: {
        const resp = proto.GomokuReplayListResp.decode(body)
        if (resp.code !== E.ErrOk) {
          showToast(errorText(resp.code), 'error')
          return
        }
        replayList.value = (resp.games || []).map((g) => ({
          replayId: toNum(g.replayId),
          endedAt: toNum(g.endedAt),
          expiresAt: toNum(g.expiresAt),
          players: (g.players || []).map((p) => ({
            playerId: toNum(p.playerId),
            nickname: p.nickname || '',
            color: p.color ?? 0,
          })),
          winner: g.winner ?? 0,
          reason: g.reason ?? 0,
          moveCount: g.moveCount ?? 0,
          boardSize: g.boardSize ?? globalConfig.boardSize,
        }))
        break
      }
      case M.MsgGomokuReplayPlayResp: {
        const resp = proto.GomokuReplayPlayResp.decode(body)
        if (resp.code !== E.ErrOk) {
          showToast(errorText(resp.code), 'error')
          return
        }
        const rid = toNum(resp.replayId)
        currentReplaySummary.value = replayList.value.find((r) => r.replayId === rid) ?? null
        currentReplayActions.value = (resp.actions || []).map((a) => ({
          kind: a.kind ?? 0,
          color: a.color ?? 0,
          x: a.x ?? 0,
          y: a.y ?? 0,
        }))
        break
      }
    }
  })

  async function login(name: string, customPortal = '') {
    const trimmed = name.trim()
    if (!trimmed) {
      showToast('请输入账号名', 'error')
      return
    }
    loginName.value = trimmed
    portalUrl.value = customPortal
    loading.value = true
    try {
      const wsUrl = await fetchGameWsUrl(customPortal)
      await socket.connect(wsUrl)
      const req = proto.AccountLoginReq.encode(
        proto.AccountLoginReq.create({
          loginType: proto.LoginType.LoginDebug,
          loginName: trimmed,
          token: '',
        }),
      ).finish()
      socket.send(M.MsgAccountLoginReq, req)
    } catch (err) {
      loading.value = false
      showToast(err instanceof Error ? err.message : String(err), 'error')
    }
  }

  function logout() {
    socket.disconnect()
    screen.value = 'login'
    player.value = null
    matching.value = false
    roomId.value = 0
    activeModal.value = 'none'
  }

  function startMatch() {
    socket.send(M.MsgGomokuMatchStartReq, proto.GomokuMatchStartReq.encode({}).finish())
  }

  function cancelMatch() {
    socket.send(M.MsgGomokuMatchCancelReq, proto.GomokuMatchCancelReq.encode({}).finish())
  }

  function placeStone(x: number, y: number) {
    if (!isMyTurn.value) return
    const body = proto.GomokuMoveReq.encode(proto.GomokuMoveReq.create({ x, y })).finish()
    socket.send(M.MsgGomokuMoveReq, body)
  }

  function resign() {
    socket.send(M.MsgGomokuResignReq, proto.GomokuResignReq.encode({}).finish())
  }

  function offerDraw() {
    socket.send(M.MsgGomokuDrawOfferReq, proto.GomokuDrawOfferReq.encode({}).finish())
  }

  function respondDraw(accept: boolean) {
    const body = proto.GomokuDrawRespondReq.encode(proto.GomokuDrawRespondReq.create({ accept })).finish()
    socket.send(M.MsgGomokuDrawRespondReq, body)
  }

  function sendRoomChat(content: string) {
    const trimmed = content.trim()
    if (!trimmed) return
    const body = proto.ChatSendReq.encode(
      proto.ChatSendReq.create({ channel: proto.ChatChannel.ChatRoom, content: trimmed }),
    ).finish()
    socket.send(M.MsgChatSendReq, body)
  }

  function returnLobby() {
    gameOver.value = null
    roomId.value = 0
    screen.value = 'lobby'
  }

  function openShop() {
    activeModal.value = 'shop'
    socket.send(M.MsgShopListReq, proto.ShopListReq.encode({}).finish())
  }

  function buyShopItem(item: ShopItemView) {
    const body = proto.ShopBuyReq.encode(
      proto.ShopBuyReq.create({
        shopId: item.shopId,
        day: shopDay.value,
        purchased: item.purchased,
        priceFen: item.priceFen,
        beans: item.beans,
      }),
    ).finish()
    socket.send(M.MsgShopBuyReq, body)
  }

  function openRank(type: number = proto.RankType.RankScore) {
    activeModal.value = 'rank'
    rankType.value = type
    const topN = getRankConfig(type)?.defaultLimit ?? 50
    const body = proto.RankListReq.encode(proto.RankListReq.create({ topN, rankType: type })).finish()
    socket.send(M.MsgRankListReq, body)
  }

  function openReplayList() {
    activeModal.value = 'replay'
    currentReplaySummary.value = null
    currentReplayActions.value = []
    socket.send(M.MsgGomokuReplayListReq, proto.GomokuReplayListReq.encode({}).finish())
  }

  function loadReplay(replayId: number) {
    const body = proto.GomokuReplayPlayReq.encode(proto.GomokuReplayPlayReq.create({ replayId })).finish()
    socket.send(M.MsgGomokuReplayPlayReq, body)
  }

  return {
    screen,
    loading,
    toast,
    toastKind,
    player,
    logicalTimeText,
    matching,
    queueSize,
    roomId,
    boardSize,
    board,
    seats,
    currentTurn,
    lastMove,
    totalSteps,
    roomFinished,
    pendingDrawOfferBy,
    incomingDrawFrom,
    roomChats,
    gameOver,
    myColor,
    isMyTurn,
    activeModal,
    shopDay,
    shopItems,
    rankType,
    rankEntries,
    myRank,
    myRankScore,
    replayList,
    currentReplaySummary,
    currentReplayActions,
    login,
    logout,
    startMatch,
    cancelMatch,
    placeStone,
    resign,
    offerDraw,
    respondDraw,
    sendRoomChat,
    returnLobby,
    openShop,
    buyShopItem,
    openRank,
    openReplayList,
    loadReplay,
  }
})
