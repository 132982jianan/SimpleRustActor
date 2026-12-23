<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { globalConfig } from '../config/configTables'

const store = useGameStore()
const chatInput = ref('')
const chatBoxRef = ref<HTMLElement | null>(null)

const STAR_POINTS = [
  [3, 3],
  [11, 3],
  [7, 7],
  [3, 11],
  [11, 11],
]

const gridCoords = computed(() => Array.from({ length: store.boardSize }, (_, i) => i))

function stoneAt(x: number, y: number): number {
  return store.board[y * store.boardSize + x] ?? 0
}

function isLastMove(x: number, y: number): boolean {
  return !!store.lastMove && store.lastMove.x === x && store.lastMove.y === y
}

function onCellClick(x: number, y: number) {
  if (!store.isMyTurn || stoneAt(x, y) !== 0) return
  store.placeStone(x, y)
}

function submitChat() {
  if (!chatInput.value.trim()) return
  store.sendRoomChat(chatInput.value)
  chatInput.value = ''
}

function reasonText(reason: number): string {
  switch (reason) {
    case 1:
      return '五子连珠获胜'
    case 2:
      return '一方主动认输'
    case 3:
      return '双方协议和棋'
    case 4:
      return `棋盘 ${store.boardSize * store.boardSize} 格满子判和`
    default:
      return '对局结束'
  }
}

watch(
  () => store.roomChats.length,
  async () => {
    await nextTick()
    if (chatBoxRef.value) {
      chatBoxRef.value.scrollTop = chatBoxRef.value.scrollHeight
    }
  },
)
</script>

<template>
  <div class="room-page">
    <header class="topbar">
      <div class="topbar-left">
        <span class="logo">房间 #{{ store.roomId }}</span>
        <span class="turn-badge" :class="{ active: store.isMyTurn }">
          <template v-if="store.roomFinished">对局已结束</template>
          <template v-else-if="store.isMyTurn">轮到你落子（{{ store.myColor === 1 ? '黑棋' : '白棋' }}）</template>
          <template v-else>等待对手落子（{{ store.currentTurn === 1 ? '黑棋' : '白棋' }}）</template>
        </span>
        <span class="step-pill">第 {{ store.totalSteps }} 手</span>
      </div>
      <div class="topbar-right">
        <button class="btn-ghost" :disabled="store.roomFinished || store.pendingDrawOfferBy !== 0" @click="store.offerDraw()">
          求和
        </button>
        <button class="btn-danger" :disabled="store.roomFinished" @click="store.resign()">认输</button>
        <button v-if="store.roomFinished" class="btn-primary" @click="store.returnLobby()">返回大厅</button>
      </div>
    </header>

    <div class="room-layout">
      <div class="board-stage">
        <div class="players-strip">
          <div
            v-for="seat in store.seats"
            :key="seat.playerId"
            class="seat-card"
            :class="{ current: !store.roomFinished && store.currentTurn === seat.color }"
          >
            <span class="stone-dot" :class="seat.color === 1 ? 'black' : 'white'"></span>
            <div>
              <div class="seat-name">
                {{ seat.nickname }}
                <small v-if="seat.playerId === store.player?.playerId">(我)</small>
              </div>
              <div class="seat-meta">
                积分 {{ seat.score }} ·
                <span :class="seat.online ? 'online' : 'offline'">{{ seat.online ? '在线' : '离线等待重连' }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="goban-frame">
          <svg class="goban-svg" viewBox="0 0 600 600">
            <rect x="0" y="0" width="600" height="600" rx="10" fill="#e5b974" />
            <g stroke="#5b3b14" stroke-width="1.2">
              <line
                v-for="i in gridCoords"
                :key="'h-' + i"
                :x1="30"
                :y1="30 + i * 38.571"
                :x2="570"
                :y2="30 + i * 38.571"
              />
              <line
                v-for="i in gridCoords"
                :key="'v-' + i"
                :x1="30 + i * 38.571"
                :y1="30"
                :x2="30 + i * 38.571"
                :y2="570"
              />
            </g>
            <circle
              v-for="[sx, sy] in STAR_POINTS"
              :key="'star-' + sx + '-' + sy"
              :cx="30 + sx * 38.571"
              :cy="30 + sy * 38.571"
              r="4.2"
              fill="#4b2f0e"
            />
            <g v-for="y in gridCoords" :key="'row-' + y">
              <g v-for="x in gridCoords" :key="'cell-' + x + '-' + y" @click="onCellClick(x, y)" class="cell-hit">
                <circle
                  :cx="30 + x * 38.571"
                  :cy="30 + y * 38.571"
                  r="17"
                  fill="transparent"
                />
                <circle
                  v-if="stoneAt(x, y) !== 0"
                  :cx="30 + x * 38.571"
                  :cy="30 + y * 38.571"
                  r="15.8"
                  :fill="stoneAt(x, y) === 1 ? '#18181b' : '#f8fafc'"
                  :stroke="stoneAt(x, y) === 1 ? '#000' : '#94a3b8'"
                  stroke-width="1.2"
                />
                <circle
                  v-if="isLastMove(x, y)"
                  :cx="30 + x * 38.571"
                  :cy="30 + y * 38.571"
                  r="4.5"
                  fill="#ef4444"
                />
              </g>
            </g>
          </svg>
        </div>
      </div>

      <aside class="chat-panel">
        <div class="chat-header">房间聊天（近 {{ globalConfig.chatHistoryLimit }} 条）</div>
        <div class="chat-messages" ref="chatBoxRef">
          <div v-for="m in store.roomChats" :key="m.msgUid" class="chat-line">
            <span class="chat-sender">{{ m.senderName }}:</span>
            <span class="chat-text">{{ m.content }}</span>
          </div>
          <div v-if="store.roomChats.length === 0" class="chat-empty">暂无房间聊天消息</div>
        </div>
        <form class="chat-form" @submit.prevent="submitChat">
          <input v-model="chatInput" type="text" :maxlength="globalConfig.chatMaxContentLen" placeholder="与对手聊两句..." />
          <button class="btn-primary" type="submit">发送</button>
        </form>
      </aside>
    </div>

    <div v-if="store.incomingDrawFrom" class="modal-backdrop">
      <div class="modal-box small">
        <h3>对手发起求和</h3>
        <p>{{ store.incomingDrawFrom.nickname }} 请求与您协议和棋，是否同意？</p>
        <div class="modal-actions">
          <button class="btn-primary" @click="store.respondDraw(true)">同意和棋</button>
          <button class="btn-ghost" @click="store.respondDraw(false)">拒绝继续</button>
        </div>
      </div>
    </div>

    <div v-if="store.gameOver" class="modal-backdrop">
      <div class="modal-box">
        <h3>
          {{
            store.gameOver.winnerColor === 0
              ? '本局和棋'
              : store.gameOver.winnerColor === store.myColor
                ? '恭喜获胜！'
                : '惜败一局'
          }}
        </h3>
        <p class="sub">{{ reasonText(store.gameOver.reason) }}</p>
        <table class="data-table">
          <thead>
            <tr>
              <th>棋手</th>
              <th>执子</th>
              <th>积分变动</th>
              <th>当前积分</th>
              <th>当前豆子</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="d in store.gameOver.details" :key="d.playerId">
              <td>{{ d.nickname }}</td>
              <td>{{ d.color === 1 ? '黑棋' : '白棋' }}</td>
              <td>{{ d.scoreDelta >= 0 ? '+' + d.scoreDelta : d.scoreDelta }}</td>
              <td>{{ d.newScore }}</td>
              <td>{{ d.newBeans }}</td>
            </tr>
          </tbody>
        </table>
        <div class="modal-actions">
          <button class="btn-primary" @click="store.returnLobby()">返回大厅</button>
        </div>
      </div>
    </div>
  </div>
</template>
