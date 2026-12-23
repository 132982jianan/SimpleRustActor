<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { globalConfig } from '../config/configTables'

const store = useGameStore()
const cursor = ref(0)
const playing = ref(false)
let timer: number | null = null

const boardSize = computed(() => store.currentReplaySummary?.boardSize || globalConfig.boardSize)
const gridCoords = computed(() => Array.from({ length: boardSize.value }, (_, i) => i))

const replayBoard = computed(() => {
  const arr = Array(boardSize.value * boardSize.value).fill(0)
  for (let i = 0; i < cursor.value && i < store.currentReplayActions.length; i++) {
    const a = store.currentReplayActions[i]
    if (a.kind === 1) {
      arr[a.y * boardSize.value + a.x] = a.color
    }
  }
  return arr
})

const currentActionText = computed(() => {
  if (cursor.value === 0) return '开局初始棋盘'
  const a = store.currentReplayActions[cursor.value - 1]
  if (!a) return ''
  const side = a.color === 1 ? '黑棋' : '白棋'
  switch (a.kind) {
    case 1:
      return `第 ${cursor.value} 步：${side} 落子 (${a.x}, ${a.y})`
    case 2:
      return `第 ${cursor.value} 步：${side} 认输`
    case 3:
      return `第 ${cursor.value} 步：${side} 发起求和`
    case 4:
      return `第 ${cursor.value} 步：${side} 拒绝求和`
    case 5:
      return `第 ${cursor.value} 步：${side} 同意和棋`
    default:
      return ''
  }
})

function stopPlay() {
  playing.value = false
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
}

function togglePlay() {
  if (playing.value) {
    stopPlay()
    return
  }
  if (cursor.value >= store.currentReplayActions.length) cursor.value = 0
  playing.value = true
  timer = window.setInterval(() => {
    if (cursor.value < store.currentReplayActions.length) {
      cursor.value++
    } else {
      stopPlay()
    }
  }, 600)
}

function formatTs(ms: number): string {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(ms))
}

watch(
  () => store.currentReplayActions,
  () => {
    stopPlay()
    cursor.value = store.currentReplayActions.length
  },
)

onUnmounted(stopPlay)
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeModal = 'none'">
    <div class="modal-box xwide">
      <div class="modal-header">
        <h3>{{ globalConfig.replayRetentionHours }} 逻辑小时五子棋棋谱回放</h3>
        <button class="btn-ghost" @click="store.activeModal = 'none'">关闭</button>
      </div>

      <div class="replay-layout">
        <div class="replay-list">
          <div
            v-for="g in store.replayList"
            :key="g.replayId"
            class="replay-item"
            :class="{ selected: store.currentReplaySummary?.replayId === g.replayId }"
            @click="store.loadReplay(g.replayId)"
          >
            <div class="replay-title">
              棋谱 #{{ g.replayId }} · {{ g.players.map((p) => (p.color === 1 ? '⚫' : '⚪') + p.nickname).join(' vs ') }}
            </div>
            <div class="replay-meta">
              {{ g.moveCount }} 手 · 终局 {{ formatTs(g.endedAt) }}
            </div>
          </div>
          <div v-if="store.replayList.length === 0" class="chat-empty">近 {{ globalConfig.replayRetentionHours }} 逻辑小时暂无终局棋谱</div>
        </div>

        <div class="replay-viewer">
          <template v-if="store.currentReplaySummary">
            <svg class="goban-svg small" viewBox="0 0 600 600">
              <rect x="0" y="0" width="600" height="600" rx="10" fill="#e5b974" />
              <g stroke="#5b3b14" stroke-width="1.2">
                <line v-for="i in gridCoords" :key="'rh-' + i" :x1="30" :y1="30 + i * 38.571" :x2="570" :y2="30 + i * 38.571" />
                <line v-for="i in gridCoords" :key="'rv-' + i" :x1="30 + i * 38.571" :y1="30" :x2="30 + i * 38.571" :y2="570" />
              </g>
              <g v-for="y in gridCoords" :key="'rr-' + y">
                <g v-for="x in gridCoords" :key="'rc-' + x + '-' + y">
                  <circle
                    v-if="replayBoard[y * boardSize + x] !== 0"
                    :cx="30 + x * 38.571"
                    :cy="30 + y * 38.571"
                    r="15.5"
                    :fill="replayBoard[y * boardSize + x] === 1 ? '#18181b' : '#f8fafc'"
                    :stroke="replayBoard[y * boardSize + x] === 1 ? '#000' : '#94a3b8'"
                  />
                </g>
              </g>
            </svg>
            <div class="replay-status">{{ currentActionText }}</div>
            <div class="replay-controls">
              <button class="btn-ghost" @click="stopPlay(); cursor = 0">起点</button>
              <button class="btn-ghost" @click="stopPlay(); cursor = Math.max(0, cursor - 1)">上一步</button>
              <button class="btn-primary" @click="togglePlay()">{{ playing ? '暂停' : '自动播放' }}</button>
              <button class="btn-ghost" @click="stopPlay(); cursor = Math.min(store.currentReplayActions.length, cursor + 1)">下一步</button>
              <button class="btn-ghost" @click="stopPlay(); cursor = store.currentReplayActions.length">终局</button>
            </div>
          </template>
          <div v-else class="chat-empty">点击左侧棋谱即可开始复盘</div>
        </div>
      </div>
    </div>
  </div>
</template>
